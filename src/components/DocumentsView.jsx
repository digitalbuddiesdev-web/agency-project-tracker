import React, { useState, useEffect, useCallback, useRef } from 'react'
import { supabase } from '../lib/supabase'
import {
  IconFileText,
  IconFileSpreadsheet,
  IconPresentation,
  IconImage,
  IconCode,
  IconMusic,
  IconVideo,
  IconArchive,
  IconFile,
  IconSearch,
  IconDownload,
  IconEye,
  IconTrash,
  IconX,
  IconPlus,
  IconLink,
  IconMaximize,
  IconMinimize,
  IconGrid,
  IconList,
  IconUploadCloud,
  IconAlertTriangle,
  IconInbox,
  IconCopy,
} from './Icons'

export const BUCKET_NAME = 'Documents'

// Storage bucket helper: prefers 'Documents', with fallback to lowercase 'documents' if needed
async function executeStorageAction(actionFn) {
  try {
    const res = await actionFn(supabase.storage.from(BUCKET_NAME))
    if (res?.error && res.error.message?.toLowerCase().includes('bucket not found')) {
      return await actionFn(supabase.storage.from('documents'))
    }
    return res
  } catch (err) {
    if (err?.message?.toLowerCase().includes('bucket not found')) {
      return await actionFn(supabase.storage.from('documents'))
    }
    throw err
  }
}

// Helper: Format bytes into human readable format (KB, MB, GB)
export function fmtFileSize(bytes) {
  if (!bytes || bytes <= 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
}

// Helper: Get file extension
export function getFileExt(filename) {
  if (!filename) return ''
  const parts = filename.split('.')
  return parts.length > 1 ? parts.pop().toLowerCase() : ''
}

// Helper: Determine file kind for icons and preview
export function getFileTypeInfo(mimeType = '', filename = '') {
  const ext = getFileExt(filename)
  const mime = (mimeType || '').toLowerCase()

  if (mime.includes('pdf') || ext === 'pdf') {
    return { kind: 'pdf', label: 'PDF Document', color: '#f43f5e', iconComponent: IconFileText }
  }
  if (mime.startsWith('image/') || ['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg', 'bmp'].includes(ext)) {
    return { kind: 'image', label: 'Image', color: '#06b6d4', iconComponent: IconImage }
  }
  if (['doc', 'docx'].includes(ext) || mime.includes('word') || mime.includes('document')) {
    return { kind: 'word', label: 'Word Document', color: '#4f6bf5', iconComponent: IconFileText }
  }
  if (['xls', 'xlsx', 'csv'].includes(ext) || mime.includes('sheet') || mime.includes('excel') || mime.includes('csv')) {
    return { kind: 'spreadsheet', label: 'Spreadsheet', color: '#10b981', iconComponent: IconFileSpreadsheet }
  }
  if (['ppt', 'pptx'].includes(ext) || mime.includes('presentation') || mime.includes('powerpoint')) {
    return { kind: 'presentation', label: 'Presentation', color: '#f59e0b', iconComponent: IconPresentation }
  }
  if (mime.startsWith('text/') || ['txt', 'md', 'json', 'js', 'jsx', 'ts', 'tsx', 'html', 'css', 'sql', 'py', 'xml', 'yaml', 'yml'].includes(ext)) {
    return { kind: 'text', label: 'Text / Code', color: '#8b5cf6', iconComponent: IconCode }
  }
  if (mime.startsWith('audio/') || ['mp3', 'wav', 'ogg', 'm4a'].includes(ext)) {
    return { kind: 'audio', label: 'Audio', color: '#ec4899', iconComponent: IconMusic }
  }
  if (mime.startsWith('video/') || ['mp4', 'webm', 'mov', 'mkv'].includes(ext)) {
    return { kind: 'video', label: 'Video', color: '#a855f7', iconComponent: IconVideo }
  }
  if (['zip', 'rar', '7z', 'tar', 'gz'].includes(ext) || mime.includes('zip') || mime.includes('compressed')) {
    return { kind: 'archive', label: 'Archive', color: '#f97316', iconComponent: IconArchive }
  }
  return { kind: 'generic', label: 'File', color: '#8b95a8', iconComponent: IconFile }
}

const CATEGORIES = ['All', 'General', 'Contract', 'Design Spec', 'Proposal', 'Invoice', 'Asset', 'Technical']

export default function DocumentsView({ ownerId, user, role, onNotify }) {
  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [viewMode, setViewMode] = useState('grid') // 'grid' | 'table'
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [previewDoc, setPreviewDoc] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  const isAdmin = role === 'owner'

  const fetchDocuments = useCallback(async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('documents')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error fetching documents:', error)
        onNotify?.('Failed to load documents: ' + error.message, 'error')
      } else {
        setDocuments(data || [])
      }
    } catch (err) {
      console.error(err)
      onNotify?.('Error loading documents: ' + err.message, 'error')
    } finally {
      setLoading(false)
    }
  }, [onNotify])

  useEffect(() => {
    fetchDocuments()
  }, [fetchDocuments])

  // Download a document
  const downloadDocument = async (doc, e) => {
    if (e) e.stopPropagation()
    try {
      onNotify?.(`Downloading ${doc.file_name}...`, 'info')

      // Get public URL or download blob
      let downloadUrl = null
      await executeStorageAction((storage) => {
        const { data: pubData } = storage.getPublicUrl(doc.file_path)
        downloadUrl = pubData?.publicUrl
        return pubData
      })

      // Attempt direct storage blob download for reliable saving with correct filename
      const { data: blobData, error: blobErr } = await executeStorageAction((storage) =>
        storage.download(doc.file_path)
      )

      if (!blobErr && blobData) {
        const blobUrl = URL.createObjectURL(blobData)
        const a = document.createElement('a')
        a.href = blobUrl
        a.download = doc.file_name || doc.name || 'document'
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(blobUrl)
        onNotify?.(`Downloaded ${doc.file_name}`, 'success')
        return
      }

      // Fallback to direct URL
      if (downloadUrl) {
        const a = document.createElement('a')
        a.href = downloadUrl
        a.download = doc.file_name || doc.name
        a.target = '_blank'
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        onNotify?.(`Downloaded ${doc.file_name}`, 'success')
      }
    } catch (err) {
      console.error('Download error:', err)
      onNotify?.('Download failed: ' + err.message, 'error')
    }
  }

  // Delete a document (admin only)
  const handleDelete = async (doc, e) => {
    if (e) e.stopPropagation()
    if (!isAdmin) {
      onNotify?.('Only workspace admin can delete documents', 'error')
      return
    }
    if (!window.confirm(`Delete document "${doc.name}"? This cannot be undone.`)) return

    setDeletingId(doc.id)
    try {
      // 1. Delete from Supabase Storage
      if (doc.file_path) {
        await executeStorageAction((storage) => storage.remove([doc.file_path]))
      }
      // 2. Delete database record
      const { error: dbErr } = await supabase.from('documents').delete().eq('id', doc.id)
      if (dbErr) throw dbErr

      onNotify?.(`Deleted "${doc.name}"`, 'success')
      if (previewDoc?.id === doc.id) {
        setPreviewDoc(null)
      }
      fetchDocuments()
    } catch (err) {
      console.error('Delete error:', err)
      onNotify?.('Failed to delete: ' + err.message, 'error')
    } finally {
      setDeletingId(null)
    }
  }

  // Filtered documents
  const filteredDocs = documents.filter((doc) => {
    const matchCategory = categoryFilter === 'All' || doc.category === categoryFilter
    const q = search.toLowerCase().trim()
    const matchSearch =
      !q ||
      (doc.name || '').toLowerCase().includes(q) ||
      (doc.file_name || '').toLowerCase().includes(q) ||
      (doc.category || '').toLowerCase().includes(q) ||
      (doc.description || '').toLowerCase().includes(q) ||
      (doc.uploaded_by_email || '').toLowerCase().includes(q)
    return matchCategory && matchSearch
  })

  // Quick stats
  const totalSize = documents.reduce((sum, d) => sum + (Number(d.file_size) || 0), 0)

  return (
    <div className="documents-container">
      {/* Header Bar */}
      <div className="doc-header">
        <div>
          <h2>Shared Documents</h2>
          <div className="doc-subtitle">
            {isAdmin ? (
              <span className="admin-pill">Admin Access • You can upload & manage documents</span>
            ) : (
              <span>Workspace Library • Click any file to preview or download</span>
            )}
            <span className="doc-stats-summary">
              ({documents.length} {documents.length === 1 ? 'file' : 'files'} • {fmtFileSize(totalSize)})
            </span>
          </div>
        </div>
        <div className="doc-header-actions">
          {isAdmin && (
            <button
              className="primary upload-btn"
              onClick={() => setShowUploadModal(true)}
            >
              <IconPlus size={15} /> Upload Document
            </button>
          )}
        </div>
      </div>

      {/* Toolbar / Filters */}
      <div className="doc-toolbar">
        <div className="doc-search-wrap">
          <IconSearch size={15} className="search-icon" />
          <input
            type="search"
            placeholder="Search documents by name, category, or uploader..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button className="ghost clear-btn" onClick={() => setSearch('')} title="Clear search">
              <IconX size={13} />
            </button>
          )}
        </div>

        <div className="doc-filters">
          <div className="category-chips">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                className={`category-chip ${categoryFilter === cat ? 'active' : ''}`}
                onClick={() => setCategoryFilter(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="view-mode-toggle">
            <button
              className={`icon-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
              title="Grid View"
            >
              <IconGrid size={15} />
            </button>
            <button
              className={`icon-btn ${viewMode === 'table' ? 'active' : ''}`}
              onClick={() => setViewMode('table')}
              title="Table View"
            >
              <IconList size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      {loading ? (
        <div className="empty">
          <div className="spinner" />
          <p>Loading documents...</p>
        </div>
      ) : filteredDocs.length === 0 ? (
        <div className="empty">
          <div className="big">
            <IconInbox size={48} color="var(--muted-2)" />
          </div>
          <h3>No documents found</h3>
          <p className="muted">
            {search || categoryFilter !== 'All'
              ? 'Try adjusting your search query or category filters.'
              : isAdmin
              ? 'No documents have been uploaded yet. Click "+ Upload Document" to share files with your team.'
              : 'The workspace admin has not uploaded any documents yet.'}
          </p>
          {isAdmin && !search && categoryFilter === 'All' && (
            <button
              className="primary"
              style={{ marginTop: 14 }}
              onClick={() => setShowUploadModal(true)}
            >
              <IconPlus size={15} /> Upload First Document
            </button>
          )}
        </div>
      ) : viewMode === 'grid' ? (
        /* Grid Cards View */
        <div className="doc-grid">
          {filteredDocs.map((doc) => {
            const typeInfo = getFileTypeInfo(doc.file_type, doc.file_name)
            const IconComponent = typeInfo.iconComponent
            return (
              <div
                key={doc.id}
                className="doc-card"
                onClick={() => setPreviewDoc(doc)}
              >
                <div className="doc-card-top">
                  <div
                    className="doc-type-icon-box"
                    style={{ background: `${typeInfo.color}15`, borderColor: `${typeInfo.color}35` }}
                  >
                    <IconComponent size={22} color={typeInfo.color} />
                  </div>
                  <span className="doc-cat-badge">{doc.category || 'General'}</span>
                </div>

                <div className="doc-card-body">
                  <h4 className="doc-title" title={doc.name}>
                    {doc.name}
                  </h4>
                  <div className="doc-filename" title={doc.file_name}>
                    {doc.file_name}
                  </div>
                  {doc.description && (
                    <p className="doc-desc" title={doc.description}>
                      {doc.description}
                    </p>
                  )}
                </div>

                <div className="doc-card-footer">
                  <div className="doc-meta">
                    <span>{fmtFileSize(doc.file_size)}</span>
                    <span className="dot-sep">•</span>
                    <span>{doc.created_at ? new Date(doc.created_at).toLocaleDateString() : '—'}</span>
                  </div>

                  <div className="doc-card-actions" onClick={(e) => e.stopPropagation()}>
                    <button
                      className="doc-action-btn preview-action"
                      onClick={() => setPreviewDoc(doc)}
                      title="Preview Document"
                    >
                      <IconEye size={12} /> Preview
                    </button>
                    <button
                      className="doc-action-btn download-action"
                      onClick={(e) => downloadDocument(doc, e)}
                      title="Download Document"
                    >
                      <IconDownload size={12} /> Download
                    </button>
                    {isAdmin && (
                      <button
                        className="doc-action-btn delete-action"
                        onClick={(e) => handleDelete(doc, e)}
                        title="Delete Document"
                        disabled={deletingId === doc.id}
                      >
                        <IconTrash size={13} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        /* Table View */
        <div className="table-wrap">
          <table className="table doc-table">
            <thead>
              <tr>
                <th>Document Name</th>
                <th>Category</th>
                <th>Type</th>
                <th>Size</th>
                <th>Uploaded By</th>
                <th>Date</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredDocs.map((doc) => {
                const typeInfo = getFileTypeInfo(doc.file_type, doc.file_name)
                const IconComponent = typeInfo.iconComponent
                return (
                  <tr
                    key={doc.id}
                    className="clickable-row"
                    onClick={() => setPreviewDoc(doc)}
                  >
                    <td>
                      <div className="doc-table-name">
                        <span className="doc-table-icon" style={{ display: 'flex', color: typeInfo.color }}>
                          <IconComponent size={20} color={typeInfo.color} />
                        </span>
                        <div>
                          <strong>{doc.name}</strong>
                          <div className="cell-sub">{doc.file_name}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="doc-cat-badge">{doc.category || 'General'}</span>
                    </td>
                    <td>
                      <span style={{ color: typeInfo.color, fontSize: 12, fontWeight: 500 }}>
                        {typeInfo.label}
                      </span>
                    </td>
                    <td>{fmtFileSize(doc.file_size)}</td>
                    <td>
                      <span className="cell-uploader">
                        {doc.uploaded_by_email ? doc.uploaded_by_email.split('@')[0] : 'Admin'}
                      </span>
                    </td>
                    <td>
                      {doc.created_at ? new Date(doc.created_at).toLocaleDateString() : '—'}
                    </td>
                    <td>
                      <div className="row-actions" onClick={(e) => e.stopPropagation()}>
                        <button onClick={() => setPreviewDoc(doc)} title="Preview">
                          <IconEye size={13} /> Preview
                        </button>
                        <button
                          className="primary"
                          onClick={(e) => downloadDocument(doc, e)}
                          title="Download"
                        >
                          <IconDownload size={13} /> Download
                        </button>
                        {isAdmin && (
                          <button
                            className="danger"
                            onClick={(e) => handleDelete(doc, e)}
                            title="Delete"
                            disabled={deletingId === doc.id}
                          >
                            <IconTrash size={13} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Upload Document Modal (Admin Only) */}
      {showUploadModal && isAdmin && (
        <UploadModal
          ownerId={ownerId}
          user={user}
          onClose={() => setShowUploadModal(false)}
          onSuccess={() => {
            setShowUploadModal(false)
            fetchDocuments()
          }}
          onNotify={onNotify}
        />
      )}

      {/* Rich Document Preview Modal (Everyone) */}
      {previewDoc && (
        <DocumentPreviewModal
          doc={previewDoc}
          onClose={() => setPreviewDoc(null)}
          onDownload={(d) => downloadDocument(d)}
          isAdmin={isAdmin}
          onDelete={(d) => handleDelete(d)}
          onNotify={onNotify}
        />
      )}
    </div>
  )
}

// --------------------------------------------------------------------------
// Upload Modal Component (Admin Only)
// --------------------------------------------------------------------------
function UploadModal({ ownerId, user, onClose, onSuccess, onNotify }) {
  const [file, setFile] = useState(null)
  const [name, setName] = useState('')
  const [category, setCategory] = useState('General')
  const [customCategory, setCustomCategory] = useState('')
  const [description, setDescription] = useState('')
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState(null)
  const [isDragOver, setIsDragOver] = useState(false)
  const fileInputRef = useRef(null)

  const handleFileSelect = (selectedFile) => {
    if (!selectedFile) return
    setError(null)
    setFile(selectedFile)

    // Pre-populate document name if not already set
    if (!name) {
      const cleanName = selectedFile.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ')
      setName(cleanName.charAt(0).toUpperCase() + cleanName.slice(1))
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragOver(false)
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileSelect(e.dataTransfer.files[0])
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!file) {
      setError('Please select a file to upload')
      return
    }
    if (!name.trim()) {
      setError('Document title is required')
      return
    }

    setUploading(true)
    setError(null)
    setProgress(20)

    try {
      // 1. Sanitize file name & generate unique path in bucket
      const sanitizedName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
      const filePath = `${ownerId}/${Date.now()}_${sanitizedName}`

      setProgress(40)

      // 2. Upload file to Supabase Storage ('Documents' bucket with fallback)
      const { data: storageData, error: storageErr } = await executeStorageAction((storage) =>
        storage.upload(filePath, file, {
          cacheControl: '3600',
          upsert: false,
        })
      )

      if (storageErr) throw storageErr

      setProgress(75)

      // 3. Insert metadata record in public.documents
      const finalCategory = category === 'Custom' ? customCategory.trim() || 'General' : category

      const docPayload = {
        owner_id: ownerId,
        uploaded_by: user?.id,
        uploaded_by_email: user?.email,
        name: name.trim(),
        file_name: file.name,
        file_path: filePath,
        file_size: file.size,
        file_type: file.type || 'application/octet-stream',
        category: finalCategory,
        description: description.trim() || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }

      const { error: dbErr } = await supabase.from('documents').insert(docPayload)
      if (dbErr) throw dbErr

      setProgress(100)
      onNotify?.(`"${name}" uploaded successfully!`, 'success')
      onSuccess()
    } catch (err) {
      console.error('Upload failed:', err)
      setError('Upload failed: ' + (err.message || 'Unknown error'))
      onNotify?.('Upload failed: ' + err.message, 'error')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div
      className="modal-backdrop open"
      onClick={(e) => {
        if (e.target === e.currentTarget && !uploading) onClose()
      }}
    >
      <div className="modal doc-upload-modal">
        <div className="modal-header-with-close">
          <h2>Upload Document (Admin)</h2>
          <button className="ghost close-modal-btn" onClick={onClose} disabled={uploading}>
            <IconX size={16} />
          </button>
        </div>

        <p className="modal-sub">
          Uploaded files will be securely accessible to all team members in this workspace.
        </p>

        <form onSubmit={handleSubmit}>
          {/* File Drag and Drop Zone */}
          <div
            className={`file-dropzone ${isDragOver ? 'drag-over' : ''} ${file ? 'has-file' : ''}`}
            onDragOver={(e) => {
              e.preventDefault()
              setIsDragOver(true)
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              type="file"
              ref={fileInputRef}
              style={{ display: 'none' }}
              onChange={(e) => handleFileSelect(e.target.files[0])}
            />

            {file ? (
              <div className="dropzone-file-info">
                <span className="file-icon-large" style={{ color: getFileTypeInfo(file.type, file.name).color }}>
                  {React.createElement(getFileTypeInfo(file.type, file.name).iconComponent, { size: 36, color: getFileTypeInfo(file.type, file.name).color })}
                </span>
                <div className="file-details">
                  <strong>{file.name}</strong>
                  <span>
                    {fmtFileSize(file.size)} • {file.type || 'Unknown type'}
                  </span>
                </div>
                <button
                  type="button"
                  className="ghost change-file-btn"
                  onClick={(e) => {
                    e.stopPropagation()
                    fileInputRef.current?.click()
                  }}
                >
                  Change File
                </button>
              </div>
            ) : (
              <div className="dropzone-placeholder">
                <div className="upload-cloud-icon" style={{ display: 'flex', justifyContent: 'center' }}>
                  <IconUploadCloud size={44} color="var(--accent)" />
                </div>
                <strong>Drag and drop a document here, or click to browse</strong>
                <p className="muted">
                  Supports PDF, Images, Word, Excel, PowerPoint, Code/Text, Archives, and more.
                </p>
              </div>
            )}
          </div>

          <div className="form-grid" style={{ marginTop: 18 }}>
            <div className="full">
              <label className="required">Document Title / Display Name</label>
              <input
                type="text"
                placeholder="e.g. Master Services Agreement 2026"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div>
              <label>Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="General">General</option>
                <option value="Contract">Contract</option>
                <option value="Design Spec">Design Spec</option>
                <option value="Proposal">Proposal</option>
                <option value="Invoice">Invoice</option>
                <option value="Asset">Asset / Media</option>
                <option value="Technical">Technical Document</option>
                <option value="Custom">+ Custom Category...</option>
              </select>
            </div>

            {category === 'Custom' && (
              <div>
                <label className="required">Custom Category Name</label>
                <input
                  type="text"
                  placeholder="e.g. Client Briefs"
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="full">
              <label>Notes / Description (Optional)</label>
              <textarea
                placeholder="Brief summary or context about this document..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
              />
            </div>
          </div>

          {uploading && (
            <div className="upload-progress-wrap">
              <div className="progress-bar" style={{ width: '100%', height: 8 }}>
                <div
                  className="progress-fill"
                  style={{ width: `${progress}%`, transition: 'width 0.3s ease' }}
                />
              </div>
              <div className="progress-status-text">
                Uploading to secure storage ({progress}%)...
              </div>
            </div>
          )}

          {error && <div className="auth-error" style={{ marginTop: 16 }}>{error}</div>}

          <div className="modal-actions" style={{ marginTop: 24 }}>
            <button type="button" onClick={onClose} disabled={uploading}>
              Cancel
            </button>
            <button className="primary" type="submit" disabled={uploading || !file}>
              {uploading ? 'Uploading...' : 'Upload Document'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// --------------------------------------------------------------------------
// Rich Document Preview Modal (Available to All Workspace Members)
// --------------------------------------------------------------------------
function DocumentPreviewModal({ doc, onClose, onDownload, isAdmin, onDelete, onNotify }) {
  const [docUrl, setDocUrl] = useState('')
  const [textContent, setTextContent] = useState(null)
  const [loadingPreview, setLoadingPreview] = useState(true)
  const [previewError, setPreviewError] = useState(null)
  const [isFullScreen, setIsFullScreen] = useState(false)
  const [zoomLevel, setZoomLevel] = useState(1)

  const typeInfo = getFileTypeInfo(doc.file_type, doc.file_name)
  const IconComponent = typeInfo.iconComponent

  useEffect(() => {
    let isMounted = true

    const loadPreview = async () => {
      setLoadingPreview(true)
      setPreviewError(null)

      try {
        // 1. Get Public or Signed URL for viewing ('Documents' bucket)
        let previewTargetUrl = null
        await executeStorageAction((storage) => {
          const { data: pubData } = storage.getPublicUrl(doc.file_path)
          previewTargetUrl = pubData?.publicUrl
          return pubData
        })

        // If bucket is private or URL needs signed authorization, fallback to signed URL
        if (!previewTargetUrl) {
          await executeStorageAction(async (storage) => {
            const { data: signData } = await storage.createSignedUrl(doc.file_path, 3600)
            if (signData?.signedUrl) previewTargetUrl = signData.signedUrl
            return signData
          })
        }

        if (isMounted) {
          setDocUrl(previewTargetUrl)
        }

        // 2. If it's a text/code file, fetch its raw text content for syntax display
        if (typeInfo.kind === 'text') {
          const { data: blob, error: blobErr } = await executeStorageAction((storage) =>
            storage.download(doc.file_path)
          )

          if (!blobErr && blob) {
            const text = await blob.text()
            if (isMounted) setTextContent(text)
          } else if (previewTargetUrl) {
            const res = await fetch(previewTargetUrl)
            if (res.ok) {
              const text = await res.text()
              if (isMounted) setTextContent(text)
            }
          }
        }
      } catch (err) {
        console.error('Failed to prepare document preview:', err)
        if (isMounted) {
          setPreviewError('Unable to load inline preview: ' + err.message)
        }
      } finally {
        if (isMounted) setLoadingPreview(false)
      }
    }

    loadPreview()

    // Close on Escape key
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      isMounted = false
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [doc, typeInfo.kind, onClose])

  const copyLink = async () => {
    if (!docUrl) return
    try {
      await navigator.clipboard.writeText(docUrl)
      onNotify?.('Document URL copied to clipboard!', 'success')
    } catch {
      onNotify?.('Could not copy link', 'error')
    }
  }

  return (
    <div
      className={`modal-backdrop open preview-backdrop ${isFullScreen ? 'fullscreen-mode' : ''}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className={`modal doc-preview-modal ${isFullScreen ? 'fullscreen' : ''}`}>
        {/* Preview Top Header */}
        <div className="preview-header">
          <div className="preview-title-info">
            <span className="preview-type-icon" style={{ display: 'flex', color: typeInfo.color }}>
              <IconComponent size={26} color={typeInfo.color} />
            </span>
            <div>
              <h3>{doc.name}</h3>
              <div className="preview-meta-chips">
                <span className="doc-cat-badge">{doc.category || 'General'}</span>
                <span className="preview-meta-text">{doc.file_name}</span>
                <span className="dot-sep">•</span>
                <span className="preview-meta-text">{fmtFileSize(doc.file_size)}</span>
                <span className="dot-sep">•</span>
                <span className="preview-meta-text">
                  Uploaded by {doc.uploaded_by_email ? doc.uploaded_by_email.split('@')[0] : 'Admin'}
                </span>
              </div>
            </div>
          </div>

          <div className="preview-actions">
            <button
              className="preview-btn"
              onClick={copyLink}
              title="Copy Document Link"
            >
              <IconLink size={14} /> Link
            </button>
            <button
              className="preview-btn"
              onClick={() => setIsFullScreen((prev) => !prev)}
              title={isFullScreen ? 'Exit Full Screen' : 'Full Screen'}
            >
              {isFullScreen ? (
                <>
                  <IconMinimize size={14} /> Exit Full
                </>
              ) : (
                <>
                  <IconMaximize size={14} /> Full Screen
                </>
              )}
            </button>
            <button
              className="primary preview-btn"
              onClick={() => onDownload(doc)}
              title="Download File"
            >
              <IconDownload size={14} /> Download
            </button>
            {isAdmin && (
              <button
                className="danger preview-btn"
                onClick={() => onDelete(doc)}
                title="Delete Document (Admin)"
              >
                <IconTrash size={14} />
              </button>
            )}
            <button
              className="ghost close-btn"
              onClick={onClose}
              title="Close Preview (Esc)"
            >
              <IconX size={16} />
            </button>
          </div>
        </div>

        {/* Preview Content Area */}
        <div className="preview-body">
          {loadingPreview ? (
            <div className="preview-loading">
              <div className="spinner" />
              <p>Preparing document preview...</p>
            </div>
          ) : previewError ? (
            <div className="preview-fallback-card">
              <div className="fallback-icon" style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
                <IconAlertTriangle size={42} color="var(--amber)" />
              </div>
              <h4>Preview Note</h4>
              <p>{previewError}</p>
              <button className="primary" onClick={() => onDownload(doc)} style={{ marginTop: 14 }}>
                <IconDownload size={14} /> Download File to View
              </button>
            </div>
          ) : (
            <div className="preview-canvas">
              {/* PDF PREVIEW */}
              {typeInfo.kind === 'pdf' && (
                <div className="pdf-preview-container">
                  <iframe
                    src={`${docUrl}#toolbar=1&view=FitH`}
                    title={doc.name}
                    className="pdf-iframe"
                    frameBorder="0"
                  />
                </div>
              )}

              {/* IMAGE PREVIEW */}
              {typeInfo.kind === 'image' && (
                <div className="image-preview-container">
                  <div className="image-controls">
                    <button
                      onClick={() => setZoomLevel((z) => Math.max(0.5, z - 0.25))}
                      title="Zoom Out"
                    >
                      −
                    </button>
                    <span>{Math.round(zoomLevel * 100)}%</span>
                    <button
                      onClick={() => setZoomLevel((z) => Math.min(3, z + 0.25))}
                      title="Zoom In"
                    >
                      +
                    </button>
                    <button onClick={() => setZoomLevel(1)} title="Reset Zoom">
                      Reset
                    </button>
                  </div>
                  <div className="image-scroll-box">
                    <img
                      src={docUrl}
                      alt={doc.name}
                      style={{
                        transform: `scale(${zoomLevel})`,
                        transition: 'transform 0.15s ease',
                      }}
                    />
                  </div>
                </div>
              )}

              {/* TEXT / CODE PREVIEW */}
              {typeInfo.kind === 'text' && (
                <div className="text-preview-container">
                  <div className="text-preview-header">
                    <span>Text Preview • {doc.file_name}</span>
                    <button
                      className="ghost"
                      style={{ padding: '4px 10px', fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 6 }}
                      onClick={() => {
                        if (textContent) {
                          navigator.clipboard.writeText(textContent)
                          onNotify?.('Text copied to clipboard', 'success')
                        }
                      }}
                    >
                      <IconCopy size={13} /> Copy All
                    </button>
                  </div>
                  <pre className="text-preview-code">
                    <code>{textContent || 'No text content found in file.'}</code>
                  </pre>
                </div>
              )}

              {/* AUDIO PREVIEW */}
              {typeInfo.kind === 'audio' && (
                <div className="media-preview-container">
                  <div className="media-large-icon" style={{ display: 'flex', justifyContent: 'center' }}>
                    <IconMusic size={56} color="var(--accent)" />
                  </div>
                  <h4>{doc.name}</h4>
                  <audio controls src={docUrl} className="audio-player">
                    Your browser does not support the audio element.
                  </audio>
                </div>
              )}

              {/* VIDEO PREVIEW */}
              {typeInfo.kind === 'video' && (
                <div className="video-preview-container">
                  <video controls src={docUrl} className="video-player">
                    Your browser does not support the video element.
                  </video>
                </div>
              )}

              {/* GENERIC / OFFICE / SPREADSHEET / ZIP FALLBACK */}
              {['word', 'spreadsheet', 'presentation', 'archive', 'generic'].includes(
                typeInfo.kind
              ) && (
                <div className="preview-fallback-card">
                  <div
                    className="fallback-icon-box"
                    style={{ background: `${typeInfo.color}15`, borderColor: `${typeInfo.color}35`, color: typeInfo.color }}
                  >
                    <IconComponent size={44} color={typeInfo.color} />
                  </div>
                  <h3>{doc.name}</h3>
                  <p className="fallback-filename">{doc.file_name}</p>
                  <div className="fallback-details">
                    <span>Format: <strong>{typeInfo.label}</strong></span>
                    <span>Size: <strong>{fmtFileSize(doc.file_size)}</strong></span>
                    <span>
                      Date: <strong>{doc.created_at ? new Date(doc.created_at).toLocaleDateString() : '—'}</strong>
                    </span>
                  </div>
                  {doc.description && (
                    <div className="fallback-desc-box">
                      <p>{doc.description}</p>
                    </div>
                  )}
                  <div style={{ marginTop: 20 }}>
                    <button
                      className="primary download-prominent-btn"
                      onClick={() => onDownload(doc)}
                    >
                      <IconDownload size={16} /> Download Document ({fmtFileSize(doc.file_size)})
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
