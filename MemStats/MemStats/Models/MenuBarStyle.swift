import Foundation

/// What the menu bar item shows. The pressure color applies to all of them.
enum MenuBarStyle: String, CaseIterable, Equatable, Identifiable {
  case iconAndRAM
  case iconAndPercent
  case percentOnly
  case iconOnly
  case iconAndSize

  var id: Self { self }

  var displayName: String {
    switch self {
    case .iconAndRAM:
      return "Icon and RAM"
    case .iconAndPercent:
      return "Icon and percent"
    case .percentOnly:
      return "Percent only"
    case .iconOnly:
      return "Icon only"
    case .iconAndSize:
      return "Icon and size"
    }
  }

  var showsIcon: Bool { self != .percentOnly }

  /// Text next to the icon, empty for `iconOnly`. `nil` values mean no sample has arrived yet;
  /// their figure dashes are as wide as digits, to match a two-digit value.
  func title(percent: Int?, usedBytes: UInt64?) -> String {
    let placeholder = "\u{2012}\u{2012}"
    let percentText = (percent.map { String(min(max($0, 0), 100)) } ?? placeholder) + "%"
    switch self {
    case .iconAndRAM:
      return "RAM " + percentText
    case .iconAndPercent, .percentOnly:
      return percentText
    case .iconOnly:
      return ""
    case .iconAndSize:
      // One decimal, not the popover's two, to stay short.
      let size = usedBytes.map {
        String(format: "%.1f", Double($0) / MemoryFormat.bytesPerGigabyte)
      }
      return (size ?? placeholder) + " GB"
    }
  }
}
