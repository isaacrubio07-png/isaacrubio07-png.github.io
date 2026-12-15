// Derivados de imagen para el sitio. Lee un manifiesto JSON y, por cada entrada:
// aplica la orientación, recorta (rectángulo normalizado sobre la imagen ya orientada),
// reescala y escribe JPEG o PNG SIN metadatos (ni EXIF, ni GPS, ni perfil de dispositivo).
// No toca el original. Uso: swift scripts/imgprep.swift manifest.json
import Foundation
import ImageIO
import CoreGraphics
import UniformTypeIdentifiers

struct Item: Decodable { let src: String; let out: String; let max: Int; let crop: [Double]?; let quality: Double? }
let data = try Data(contentsOf: URL(fileURLWithPath: CommandLine.arguments[1]))
let items = try JSONDecoder().decode([Item].self, from: data)
let srgb = CGColorSpace(name: CGColorSpace.sRGB)!
var failed = 0
for it in items {
  let srcURL = URL(fileURLWithPath: (it.src as NSString).expandingTildeInPath)
  guard let source = CGImageSourceCreateWithURL(srcURL as CFURL, nil) else { print("FALLO leer \(it.src)"); failed += 1; continue }
  // Decodificación completa con la orientación aplicada a los píxeles.
  let opts: [CFString: Any] = [kCGImageSourceCreateThumbnailFromImageAlways: true,
                               kCGImageSourceCreateThumbnailWithTransform: true,
                               kCGImageSourceThumbnailMaxPixelSize: 9000]
  guard var img = CGImageSourceCreateThumbnailAtIndex(source, 0, opts as CFDictionary) else { print("FALLO decodificar \(it.src)"); failed += 1; continue }
  if let c = it.crop, c.count == 4 {
    let W = Double(img.width), H = Double(img.height)
    let r = CGRect(x: (c[0]*W).rounded(), y: (c[1]*H).rounded(), width: (c[2]*W).rounded(), height: (c[3]*H).rounded())
    if let cropped = img.cropping(to: r) { img = cropped }
  }
  let scale = min(1.0, Double(it.max) / Double(max(img.width, img.height)))
  let w = Int((Double(img.width) * scale).rounded()), h = Int((Double(img.height) * scale).rounded())
  let isPNG = it.out.hasSuffix(".png")
  let info = isPNG ? CGImageAlphaInfo.premultipliedLast.rawValue : CGImageAlphaInfo.noneSkipLast.rawValue
  guard let ctx = CGContext(data: nil, width: w, height: h, bitsPerComponent: 8, bytesPerRow: 0, space: srgb, bitmapInfo: info) else { print("FALLO contexto \(it.out)"); failed += 1; continue }
  ctx.interpolationQuality = .high
  ctx.draw(img, in: CGRect(x: 0, y: 0, width: w, height: h))
  guard let outImg = ctx.makeImage() else { failed += 1; continue }
  let outURL = URL(fileURLWithPath: it.out)
  let type = (isPNG ? UTType.png : UTType.jpeg).identifier as CFString
  guard let dest = CGImageDestinationCreateWithURL(outURL as CFURL, type, 1, nil) else { failed += 1; continue }
  let props: [CFString: Any] = isPNG ? [:] : [kCGImageDestinationLossyCompressionQuality: it.quality ?? 0.9]
  CGImageDestinationAddImage(dest, outImg, props as CFDictionary)   // sin copiar propiedades de la fuente
  if !CGImageDestinationFinalize(dest) { print("FALLO escribir \(it.out)"); failed += 1; continue }
  print("ok \(it.out) \(w)x\(h)")
}
exit(failed == 0 ? 0 : 1)
