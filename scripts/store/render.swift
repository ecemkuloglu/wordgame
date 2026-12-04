// Draws the app icon, splash image and framed store screenshots with AppKit
// (no extra tools needed on macOS).
//   swift scripts/store/render.swift icons <assets/images dir>
//   swift scripts/store/render.swift frame <in.png> <out.png> "<title>" "<subtitle>"
import AppKit

func hex(_ s: String, _ a: CGFloat = 1) -> NSColor {
  var v: UInt64 = 0
  Scanner(string: String(s.dropFirst())).scanHexInt64(&v)
  return NSColor(srgbRed: CGFloat((v >> 16) & 255) / 255, green: CGFloat((v >> 8) & 255) / 255, blue: CGFloat(v & 255) / 255, alpha: a)
}

// Colors from src/ui/theme.ts
let bg = hex("#1d1b2e"), panel = hex("#2a2742"), tile = hex("#f5e9d0"), tileShadow = hex("#c9b98f")
let tileText = hex("#2b2540"), accent = hex("#ffc46b")

func rounded(_ size: CGFloat, _ weight: NSFont.Weight) -> NSFont {
  let base = NSFont.systemFont(ofSize: size, weight: weight)
  guard let d = base.fontDescriptor.withDesign(.rounded) else { return base }
  return NSFont(descriptor: d, size: size) ?? base
}

/// Draw into an exact pixel-size bitmap and save it as PNG.
/// Opaque images are saved without an alpha channel (App Store icons must not have one).
func render(_ w: Int, _ h: Int, opaque: Bool, to path: String, _ draw: (CGRect) -> Void) {
  let alpha: CGImageAlphaInfo = opaque ? .noneSkipLast : .premultipliedLast
  let ctx = CGContext(
    data: nil, width: w, height: h, bitsPerComponent: 8, bytesPerRow: 0,
    space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: alpha.rawValue)!
  NSGraphicsContext.saveGraphicsState()
  NSGraphicsContext.current = NSGraphicsContext(cgContext: ctx, flipped: false)
  draw(CGRect(x: 0, y: 0, width: w, height: h))
  NSGraphicsContext.restoreGraphicsState()
  let url = URL(fileURLWithPath: path) as CFURL
  let dest = CGImageDestinationCreateWithURL(url, "public.png" as CFString, 1, nil)!
  CGImageDestinationAddImage(dest, ctx.makeImage()!, nil)
  CGImageDestinationFinalize(dest)
  print("wrote \(path) \(w)x\(h)")
}

func centered(_ text: String, _ font: NSFont, _ color: NSColor, in rect: CGRect) {
  let p = NSMutableParagraphStyle()
  p.alignment = .center
  let s = NSAttributedString(string: text, attributes: [.font: font, .foregroundColor: color, .paragraphStyle: p])
  let h = s.boundingRect(with: rect.size, options: [.usesLineFragmentOrigin]).height
  s.draw(with: CGRect(x: rect.minX, y: rect.midY - h / 2, width: rect.width, height: h), options: [.usesLineFragmentOrigin])
}

/// A letter tile like the game's: cream face, darker bottom edge, point value in the corner.
func drawTile(center c: CGPoint, size s: CGFloat, letter: String, points: String, ring: NSColor? = nil, tilt: CGFloat = 0) {
  NSGraphicsContext.saveGraphicsState()
  let t = NSAffineTransform()
  t.translateX(by: c.x, yBy: c.y)
  t.rotate(byDegrees: tilt)
  t.concat()
  let face = CGRect(x: -s / 2, y: -s / 2, width: s, height: s)
  let r = s * 0.22
  tileShadow.setFill()
  NSBezierPath(roundedRect: face.offsetBy(dx: 0, dy: -s * 0.06), xRadius: r, yRadius: r).fill()
  (ring ?? tile).setFill()
  NSBezierPath(roundedRect: face, xRadius: r, yRadius: r).fill()
  if ring != nil {
    tile.setFill()
    NSBezierPath(roundedRect: face.insetBy(dx: s * 0.06, dy: s * 0.06), xRadius: r * 0.8, yRadius: r * 0.8).fill()
  }
  centered(letter, rounded(s * 0.6, .heavy), tileText, in: face.offsetBy(dx: 0, dy: s * 0.02))
  let pts = NSAttributedString(string: points, attributes: [.font: rounded(s * 0.17, .bold), .foregroundColor: tileText.withAlphaComponent(0.55)])
  pts.draw(at: CGPoint(x: s / 2 - s * 0.1 - pts.size().width, y: -s / 2 + s * 0.07))
  NSGraphicsContext.restoreGraphicsState()
}

func iconArt(_ r: CGRect, scale k: CGFloat) {
  // Two tiles joined by the gold path, like a word being dragged.
  let a = CGPoint(x: r.midX - 190 * k, y: r.midY + 180 * k), b = CGPoint(x: r.midX + 190 * k, y: r.midY - 180 * k)
  let path = NSBezierPath()
  path.move(to: a)
  path.line(to: b)
  path.lineWidth = 70 * k
  path.lineCapStyle = .round
  accent.withAlphaComponent(0.85).setStroke()
  path.stroke()
  drawTile(center: a, size: 360 * k, letter: "K", points: "1", ring: accent, tilt: 6)
  drawTile(center: b, size: 360 * k, letter: "E", points: "1", ring: accent, tilt: -6)
}

func icons(_ dir: String) {
  // iOS icon: 1024², opaque, square corners (iOS rounds them).
  render(1024, 1024, opaque: true, to: "\(dir)/icon.png") { r in
    NSGradient(starting: hex("#2f2a52"), ending: bg)!.draw(in: r, angle: -90)
    iconArt(r, scale: 1)
  }
  // Splash: transparent, drawn on the bg color by expo-splash-screen.
  render(1024, 1024, opaque: false, to: "\(dir)/splash-icon.png") { r in iconArt(r, scale: 1) }
  // Android adaptive icon: art inside the middle 66% safe zone.
  render(1024, 1024, opaque: false, to: "\(dir)/android-icon-foreground.png") { r in iconArt(r, scale: 0.62) }
  render(1024, 1024, opaque: true, to: "\(dir)/android-icon-background.png") { r in bg.setFill(); r.fill() }
  render(1024, 1024, opaque: false, to: "\(dir)/android-icon-monochrome.png") { r in
    NSColor.white.setFill()
    for (x, y) in [(-93.0, 93.0), (93.0, -93.0)] {
      let s: CGFloat = 248
      NSBezierPath(roundedRect: CGRect(x: r.midX + x - s / 2, y: r.midY + y - s / 2, width: s, height: s), xRadius: 55, yRadius: 55).fill()
    }
  }
  render(48, 48, opaque: true, to: "\(dir)/favicon.png") { r in
    bg.setFill(); r.fill()
    drawTile(center: CGPoint(x: 24, y: 25), size: 40, letter: "K", points: "")
  }
}

/// App Store screenshot: caption on top, the real screenshot below with rounded corners.
func frame(_ input: String, _ output: String, _ title: String, _ subtitle: String) {
  guard let shot = NSImage(contentsOfFile: input) else { fatalError("cannot read \(input)") }
  let W = 1320, H = 2868
  render(W, H, opaque: true, to: output) { r in
    NSGradient(starting: hex("#3a2f6b"), ending: bg)!.draw(in: r, angle: -90)
    centered(title, rounded(112, .heavy), tile, in: CGRect(x: 60, y: CGFloat(H) - 330, width: CGFloat(W) - 120, height: 200))
    centered(subtitle, rounded(58, .semibold), accent, in: CGRect(x: 80, y: CGFloat(H) - 470, width: CGFloat(W) - 160, height: 120))
    let w = CGFloat(W) * 0.8
    let h = w * shot.size.height / shot.size.width
    let rect = CGRect(x: (CGFloat(W) - w) / 2, y: CGFloat(H) - 560 - h, width: w, height: h)
    let clip = NSBezierPath(roundedRect: rect, xRadius: 70, yRadius: 70)
    panel.setStroke()
    clip.lineWidth = 24
    clip.stroke()
    NSGraphicsContext.saveGraphicsState()
    clip.addClip()
    shot.draw(in: rect)
    NSGraphicsContext.restoreGraphicsState()
  }
}

let args = CommandLine.arguments
switch args.count > 1 ? args[1] : "" {
case "icons": icons(args[2])
case "frame": frame(args[2], args[3], args[4], args[5])
default: print("usage: render.swift icons <dir> | frame <in> <out> <title> <subtitle>")
}
