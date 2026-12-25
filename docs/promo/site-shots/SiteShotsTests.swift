import AppKit
import SwiftUI
import Testing

@testable import MemStats

/// Draws the landing page screenshots with made-up users. See README.md next to this file.
@MainActor struct SiteShotsTests {
  private static let output = URL(fileURLWithPath: NSTemporaryDirectory())
    .appendingPathComponent("memstats-site-shots")

  @Test func topUsers() async throws {
    let gb = Double(1 << 30)
    let free = UInt64(2.6 * gb)
    let total = UInt64(16 * gb)
    let snapshots = [("alice", 6.1), ("bob", 3.9), ("carol", 1.5), ("root", 0.9)].enumerated().map {
      ProcessSnapshot(
        user: $1.0, pid: Int32($0 + 1), rssBytes: UInt64($1.1 * gb), command: "sample")
    }
    let slices = DonutDataBuilder.buildSlices(
      totalBytes: total, freeBytes: free, snapshots: snapshots)
    let colors = DonutDataBuilder.assignPaletteIndexes(
      visibleUsers: snapshots.map(\.user), previous: [:],
      paletteCount: PopoverStyle.userPalette.count)
    let stats = MemoryStats(
      totalBytes: total, usedBytes: total - free, freeBytes: free, activeBytes: 0,
      inactiveBytes: 0, wiredBytes: 0, compressedBytes: 0, swapUsedBytes: 0, pressureLevel: .normal)

    for (name, style, user) in [
      ("users-donut", TopUsersStyle.donut, nil), ("users-bar", .bar, "bob"),
    ] {
      let view = DonutSectionView(
        slices: slices, userColorIndexes: colors, stats: stats, selectedUser: user,
        language: .english,
        glassBackgroundEnabled: false, glassOpacity: 0.5, style: .constant(style),
        onSelectUser: { _ in }
      )
      .padding(9)
      .frame(width: 366)
      .background(Color(nsColor: .windowBackgroundColor))
      let host = NSHostingView(rootView: view)
      host.frame = NSRect(origin: .zero, size: host.fittingSize)
      let window = NSWindow(
        contentRect: host.frame, styleMask: [.borderless], backing: .buffered, defer: false)
      window.contentView = host
      try await save(window, view: host, name: name)
    }
  }

  @Test func settings() async throws {
    let suiteName = "site-shots-\(UUID())"
    let defaults = try #require(UserDefaults(suiteName: suiteName))
    defer { defaults.removePersistentDomain(forName: suiteName) }
    let appState = MemStatsAppState(startSampling: false, defaults: defaults)
    appState.settings.theme = .dark
    let window = NSWindow(
      contentViewController: NSHostingController(
        rootView: SettingsView(
          appState: appState, loginItemService: LoginItemService(), onToggleOpenAtLogin: {})))
    window.title = "MemStats Settings"
    window.styleMask = [.titled, .closable, .miniaturizable]
    window.setContentSize(NSSize(width: 440, height: 702))
    try await save(window, view: try #require(window.contentView?.superview), name: "settings")
  }

  private func save(_ window: NSWindow, view: NSView, name: String) async throws {
    window.isReleasedWhenClosed = false
    window.appearance = NSAppearance(named: .darkAqua)
    window.orderFront(nil)
    defer { window.close() }
    try await Task.sleep(for: .milliseconds(800))
    let bitmap = try #require(view.bitmapImageRepForCachingDisplay(in: view.bounds))
    view.cacheDisplay(in: view.bounds, to: bitmap)
    try FileManager.default.createDirectory(at: Self.output, withIntermediateDirectories: true)
    let png = try #require(bitmap.representation(using: .png, properties: [:]))
    try png.write(to: Self.output.appendingPathComponent("\(name).png"))
  }
}
