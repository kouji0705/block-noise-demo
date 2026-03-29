import { useState, useRef, ChangeEvent } from 'react'

function App() {
  const [originalSrc, setOriginalSrc] = useState<string | null>(null)
  const [compressedSrc, setCompressedSrc] = useState<string | null>(null)
  
  // 初期値をどちらもMAXの 1.0 に変更
  const [quality, setQuality] = useState<number>(1.0) 
  const [scale, setScale] = useState<number>(1.0)

  const [originalSize, setOriginalSize] = useState<number>(0)
  const [compressedSize, setCompressedSize] = useState<number>(0)
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 })
  const [compressedDimensions, setCompressedDimensions] = useState({ width: 0, height: 0 })
  
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const calculateKB = (dataUrl: string) => {
    const base64str = dataUrl.split(',')[1]
    const decodedLength = atob(base64str).length
    return (decodedLength / 1024).toFixed(1)
  }

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const src = event.target?.result as string
      setOriginalSrc(src)
      setOriginalSize(Number(calculateKB(src)))
      // 読み込み時は現在のスライダーの値（1.0, 1.0）で処理
      processImage(src, quality, scale)
    }
    reader.readAsDataURL(file)
  }

  const processImage = (src: string, currentQuality: number, currentScale: number) => {
    const img = new Image()
    img.onload = () => {
      setDimensions({ width: img.width, height: img.height })

      // ★追加：どちらも100%（1.0）の時は、再圧縮せずに元のデータをそのままセットする
      if (currentScale === 1.0 && currentQuality === 1.0) {
        setCompressedDimensions({ width: img.width, height: img.height })
        setCompressedSrc(src)
        setCompressedSize(Number(calculateKB(src)))
        return
      }

      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      const newWidth = Math.floor(img.width * currentScale)
      const newHeight = Math.floor(img.height * currentScale)
      canvas.width = newWidth
      canvas.height = newHeight
      setCompressedDimensions({ width: newWidth, height: newHeight })

      ctx.drawImage(img, 0, 0, newWidth, newHeight)

      const newDataUrl = canvas.toDataURL('image/jpeg', currentQuality)
      setCompressedSrc(newDataUrl)
      setCompressedSize(Number(calculateKB(newDataUrl)))
    }
    img.src = src
  }

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <h1>リサイズと圧縮の仕組み体験ツール</h1>
      
      <div style={{ marginBottom: '20px' }}>
        <input type="file" accept="image/*" onChange={handleImageUpload} />
      </div>

      {originalSrc && (
        <div style={{ display: 'flex', gap: '40px', marginBottom: '20px', padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
          
          <div>
            <label style={{ fontWeight: 'bold', color: '#0056b3' }}>
              ① 寸法（ピクセル数）を変える: {Math.round(scale * 100)}%
            </label>
            <br />
            <input
              type="range" min="0.1" max="1.0" step="0.1" value={scale}
              onChange={(e) => {
                const newScale = parseFloat(e.target.value)
                setScale(newScale)
                processImage(originalSrc, quality, newScale)
              }}
              style={{ width: '250px', marginTop: '10px' }}
            />
          </div>

          <div>
            <label style={{ fontWeight: 'bold', color: '#d81b60' }}>
              ② 画質（圧縮率）を変える: {quality.toFixed(2)}
            </label>
            <br />
            <input
              type="range" min="0.0" max="1.0" step="0.01" value={quality}
              onChange={(e) => {
                const newQuality = parseFloat(e.target.value)
                setQuality(newQuality)
                processImage(originalSrc, newQuality, scale)
              }}
              style={{ width: '250px', marginTop: '10px' }}
            />
          </div>

        </div>
      )}

      <div style={{ display: 'flex', gap: '30px', alignItems: 'flex-start' }}>
        {originalSrc && (
          <div style={{ flex: 1, border: '1px solid #ccc', padding: '10px' }}>
            <h3 style={{ margin: '0 0 10px 0' }}>元の画像</h3>
            <p style={{ margin: '0 0 5px 0' }}>📁 サイズ: <strong>{originalSize} KB</strong></p>
            <p style={{ margin: '0 0 15px 0' }}>📏 寸法: {dimensions.width} x {dimensions.height} px</p>
            <img src={originalSrc} alt="Original" style={{ maxWidth: '100%', height: 'auto' }} />
          </div>
        )}

        {compressedSrc && (
          <div style={{ flex: 1, border: '1px solid #ccc', padding: '10px', backgroundColor: '#fff' }}>
            <h3 style={{ margin: '0 0 10px 0' }}>処理後の画像（JPEG）</h3>
            <p style={{ margin: '0 0 5px 0', color: compressedSize < originalSize ? 'green' : 'red' }}>
              📁 サイズ: <strong style={{ fontSize: '1.2em' }}>{compressedSize} KB</strong> 
              （元の {Math.round((compressedSize / originalSize) * 100)}%）
            </p>
            <p style={{ margin: '0 0 15px 0' }}>📏 寸法: {compressedDimensions.width} x {compressedDimensions.height} px</p>
            <img src={compressedSrc} alt="Compressed" style={{ maxWidth: '100%', height: 'auto' }} />
          </div>
        )}
      </div>

      <canvas ref={canvasRef} style={{ display: 'none' }} />
    </div>
  )
}

export default App