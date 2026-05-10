import { useRef, useState } from 'react'
import { downscaleImage } from '../../lib/stock'
import styles from './ImageUpload.module.css'

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp']
const MAX_BYTES = 5 * 1024 * 1024

export function ImageUpload({ currentUrl, onFile, onRemove, className = '' }) {
  const [preview, setPreview] = useState(null)
  const [error, setError] = useState(null)
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef()

  async function processFile(raw) {
    setError(null)
    if (!ALLOWED.includes(raw.type)) { setError('Only JPG, PNG, or WEBP files allowed.'); return }
    if (raw.size > MAX_BYTES) { setError('File is too large. Maximum 5 MB.'); return }

    try {
      const processed = await downscaleImage(raw)
      const url = URL.createObjectURL(processed)
      setPreview(url)
      onFile(processed)
    } catch {
      setError('Could not process image. Try a different file.')
    }
  }

  function onDrop(e) {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) processFile(file)
  }

  function remove() {
    setPreview(null)
    setError(null)
    if (inputRef.current) inputRef.current.value = ''
    onRemove?.()
  }

  const shown = preview || currentUrl

  return (
    <div className={[styles.wrap, className].join(' ')}>
      {shown ? (
        <div className={styles.previewWrap}>
          <img src={shown} alt="Soap preview" className={styles.preview} />
          <div className={styles.previewActions}>
            <button type="button" className={styles.replaceBtn} onClick={() => inputRef.current?.click()}>Replace</button>
            <button type="button" className={styles.removeBtn} onClick={remove}>Remove</button>
          </div>
        </div>
      ) : (
        <div
          className={[styles.dropzone, dragging ? styles.dragging : ''].join(' ')}
          onClick={() => inputRef.current?.click()}
          onDragOver={e => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          role="button"
          tabIndex={0}
          onKeyDown={e => e.key === 'Enter' && inputRef.current?.click()}
        >
          <div className={styles.ring} aria-hidden="true" />
          <span className={styles.hint}>Tap to add photo</span>
          <span className={styles.sub}>JPG or PNG · up to 5 MB</span>
        </div>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className={styles.hidden}
        onChange={e => { const f = e.target.files?.[0]; if (f) processFile(f) }}
      />
      {error && <span className={styles.error}>{error}</span>}
    </div>
  )
}
