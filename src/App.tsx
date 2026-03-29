import { useState, useRef, ChangeEvent } from 'react'

function App() {
  const [originalSrc, setOriginalSrc] = useState<string | null>(null)
  const [compressedSrc, setCompressedSrc] = useState<string | null>(null)
  // 画質（圧縮率）。0.0（最低画質）〜 1.0（最高画質）で指定します。
  const [quality, setQuality] = useState<number>(0.1) 
  
  const canvasRef = useRef<HTMLCanvasElement>(null)

  // 画像がアップロードされた時の処理
  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const src = event.target?.result as string
      setOriginalSrc(src)
      compressImage(src, quality)
    }
    reader.readAsDataURL(file)
  }

  // 画像をCanvasに描画し、指定した画質でJPEGとして再書き出し（圧縮）する処理
  const compressImage = (src: string, currentQuality: number) => {
    const img = new Image()
    img.onload = () => {
      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      // 画像の寸法（ピクセル数）はそのまま維持します
      canvas.width = img.width
      canvas.height = img.height
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)

      // ここがポイント！第2引数で「画質（0.0〜1.0）」を指定してJPEG化します
      const compressedDataUrl = canvas.toDataURL('image/jpeg', currentQuality)
      setCompressedSrc(compressedDataUrl)
    }
    img.src = src
  }

  // スライダーを動かした時の処理
  const handleQualityChange = (e: ChangeEvent<HTMLInputElement>) => {
    const newQuality = parseFloat(e.target.value)
    setQuality(newQuality)
    if (originalSrc) {
      compressImage(originalSrc, newQuality)
    }
  }

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <h1>ブロックノイズ発生ツール</h1>
      
      <div style={{ marginBottom: '20px' }}>
        <input type="file" accept="image/*" onChange={handleImageUpload} />
      </div>

      {originalSrc && (
        <div style={{ marginBottom: '20px', padding: '10px', backgroundColor: '#f0f0f0' }}>
          <label style={{ fontWeight: 'bold' }}>
            画質を調整（現在の値: {quality.toFixed(2)}）
          </label>
          <br />
          <input
            type="range"
            min="0.0"
            max="1.0"
            step="0.01"
            value={quality}
            onChange={handleQualityChange}
            style={{ width: '300px', marginTop: '10px' }}
          />
          <p style={{ fontSize: '14px', color: '#666' }}>
            数値を0に近づけるほどコンピュータが色塗りをサボり、四角いブロック（縦線・横線）が浮き出てきます。
          </p>
        </div>
      )}

      <div style={{ display: 'flex', gap: '20px' }}>
        {/* 元画像 */}
        {originalSrc && (
          <div style={{ flex: 1 }}>
            <h3>元の画像</h3>
            <img src={originalSrc} alt="Original" style={{ maxWidth: '100%', height: 'auto' }} />
          </div>
        )}

        {/* 圧縮後の画像 */}
        {compressedSrc && (
          <div style={{ flex: 1 }}>
            <h3>圧縮後の画像（JPEG）</h3>
            <img src={compressedSrc} alt="Compressed" style={{ maxWidth: '100%', height: 'auto' }} />
          </div>
        )}
      </div>

      {/* 描画用の裏方Canvas（画面には表示しない） */}
      <canvas ref={canvasRef} style={{ display: 'none' }} />
    </div>
  )
}

export default App