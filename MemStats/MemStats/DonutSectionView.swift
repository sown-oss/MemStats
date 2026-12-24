import Charts
import SwiftUI

/// The "Top Users" section: a donut or a bar, with the user list. Hover state lives here, so moving the mouse over the chart only
/// redraws this section, and only when the hovered slice changes.
struct DonutSectionView: View {
  let slices: [DonutSlice]
  let userColorIndexes: [String: Int]
  let stats: MemoryStats?
  let selectedUser: String?
  let language: AppLanguage
  let glassBackgroundEnabled: Bool
  let glassOpacity: Double
  @Binding var style: TopUsersStyle
  let onSelectUser: (String?) -> Void

  @State private var hoveredSliceID: DonutSlice.ID?

  private static let donutSize: CGFloat = 130

  var body: some View {
    GroupBox {
      VStack(alignment: .leading, spacing: 10) {
        if slices.isEmpty {
          Text("Loading…")
            .font(.footnote)
            .foregroundStyle(.secondary)
            .frame(maxWidth: .infinity, minHeight: 150, alignment: .center)

          // Without stats the summary is "Loading…" too, so skip it instead of showing it twice.
          if stats != nil {
            Text(memorySummary)
              .font(.footnote)
              .foregroundStyle(.secondary)
          }
        } else {
          if style == .donut {
            HStack(spacing: 12) {
              ZStack {
                chart
                centerOverlay
              }
              .frame(width: Self.donutSize, height: Self.donutSize)
              .modifier(chartAccessibility)

              userList
            }
          } else {
            usageBar
              .modifier(chartAccessibility)

            userList
          }

          HStack {
            Text(
              focusSlice.map(displayName) ?? AppLocalization.string("All Users", language: language)
            )
            .font(.subheadline.weight(.semibold))
            .lineLimit(1)
            Spacer()
            // Higher priority keeps the numbers whole; a long user name truncates instead.
            Text(selectionSubtitle)
              .font(.footnote.monospacedDigit())
              .foregroundStyle(.secondary)
              .lineLimit(1)
              .layoutPriority(1)
          }
        }
      }
      .frame(maxWidth: .infinity, alignment: .leading)
    } label: {
      // Overlay keeps the buttons out of the label's layout, so they do not push the box down.
      Text("Top Users")
        .font(.headline)
        .lineLimit(1)
        .frame(maxWidth: .infinity, alignment: .leading)
        .overlay(alignment: .trailing) {
          HStack(spacing: 6) {
            // Left of the style button, so that one never moves.
            if selectedUser != nil {
              Button("Clear Filter") {
                onSelectUser(nil)
              }
            }
            Button(
              AppLocalization.string(style.toggled.displayName, language: language)
            ) {
              style = style.toggled
            }
            .help(AppLocalization.string("Change chart style", language: language))
          }
          .buttonStyle(.bordered)
          .controlSize(.small)
        }
    }
    .background(
      GlassSurfaceStyle.sectionColor(
        glassEnabled: glassBackgroundEnabled,
        opacity: glassOpacity
      )
    )
    .onChange(of: slices.map(\.id)) { _, _ in
      validateSelection()
      hoveredSliceID = nil
    }
  }

  /// The chart's hover and tap are mouse only, so VoiceOver gets the slices and the filter here.
  private var chartAccessibility: some ViewModifier {
    UserChartAccessibility(
      value: accessibilityValue,
      users: userSlices.map(\.label),
      selectedUser: selectedUser,
      language: language,
      onSelectUser: onSelectUser
    )
  }

  /// One segment per slice, in the same order and colors as the donut.
  private var usageBar: some View {
    GeometryReader { geometry in
      let spacing: CGFloat = 2
      let width = max(geometry.size.width - spacing * CGFloat(max(slices.count - 1, 0)), 0)
      let total = max(slices.reduce(0.0) { $0 + $1.angleValue }, 1)
      HStack(spacing: spacing) {
        ForEach(slices) { slice in
          Rectangle()
            .fill(PopoverStyle.sliceColor(slice, userIndexes: userColorIndexes))
            .opacity(shouldDim(slice) ? 0.35 : 1)
            .frame(width: width * slice.angleValue / total)
            .contentShape(Rectangle())
            .onHover { setHover(slice, isHovered: $0) }
            .onTapGesture { toggleSelection(slice) }
        }
      }
    }
    .frame(height: 18)
    .clipShape(RoundedRectangle(cornerRadius: 4, style: .continuous))
  }

  /// Everyone using RAM, largest first. A user row filters the lists like its slice does.
  private var userList: some View {
    VStack(alignment: .leading, spacing: 8) {
      ForEach(slices.filter { $0.category != .free }) { slice in
        userRow(slice)
      }
    }
    .frame(maxWidth: .infinity, alignment: .leading)
  }

  private func userRow(_ slice: DonutSlice) -> some View {
    let isUser = userSlices.contains(slice)
    let isSelected = selectedSlice?.id == slice.id
    return HStack(spacing: 6) {
      RoundedRectangle(cornerRadius: 2)
        .fill(PopoverStyle.sliceColor(slice, userIndexes: userColorIndexes))
        .frame(width: 10, height: 10)
      Text(displayName(slice))
        .fontWeight(isSelected ? .semibold : .regular)
        .lineLimit(1)
        .truncationMode(.tail)
        .frame(maxWidth: .infinity, alignment: .leading)
        .help(displayName(slice))
      Text(MemoryFormat.size(slice.bytes))
        .foregroundStyle(.secondary)
        .fixedSize()
      Text(PopoverStyle.percentText(slice.fractionOfTotal))
        .foregroundStyle(.secondary)
        .frame(width: 32, alignment: .trailing)
    }
    .font(.footnote.monospacedDigit())
    .contentShape(Rectangle())
    // Only user rows can be clicked, so only they get the clickable highlight.
    .modifier(RowHoverHighlight(isEnabled: isUser))
    .onHover { setHover(slice, isHovered: $0) }
    .onTapGesture { toggleSelection(slice) }
    .accessibilityElement(children: .combine)
    .accessibilityAddTraits(isUser ? .isButton : [])
    .accessibilityAction { toggleSelection(slice) }
    .accessibilityAddTraits(isSelected ? .isSelected : [])
  }

  private var chart: some View {
    Chart(slices) { slice in
      SectorMark(
        angle: .value("Bytes", slice.angleValue),
        innerRadius: .ratio(0.62),
        outerRadius: focusSlice?.id == slice.id ? .ratio(1.0) : .ratio(0.93),
        angularInset: 1
      )
      .foregroundStyle(PopoverStyle.sliceColor(slice, userIndexes: userColorIndexes))
      .opacity(shouldDim(slice) ? 0.35 : 1)
    }
    .chartLegend(.hidden)
    .chartOverlay { proxy in
      GeometryReader { geometry in
        Color.clear
          .contentShape(Rectangle())
          .onContinuousHover { phase in
            switch phase {
            case .active(let location):
              guard let plotFrame = proxy.plotFrame else {
                setHoveredSlice(nil)
                return
              }
              let angle = angleValue(at: location, plotFrame: geometry[plotFrame])
              setHoveredSlice(DonutDataBuilder.sliceForSelection(angleValue: angle, in: slices))
            case .ended:
              setHoveredSlice(nil)
            }
          }
          .gesture(
            SpatialTapGesture().onEnded { event in
              guard let plotFrame = proxy.plotFrame else { return }
              let angle = angleValue(at: event.location, plotFrame: geometry[plotFrame])
              toggleSelection(at: angle)
            }
          )
      }
    }
  }

  private var centerOverlay: some View {
    VStack(spacing: 2) {
      Text(focusSlice.map(displayName) ?? AppLocalization.string("Used RAM", language: language))
        .font(.caption.weight(.semibold))
        .foregroundStyle(.secondary)
        .lineLimit(1)
        .minimumScaleFactor(0.7)
      Text(centerValue)
        .font(.footnote.weight(.semibold))
        .monospacedDigit()
    }
    .padding(.horizontal, 2)
    .padding(.vertical, 4)
    // Narrow enough that the corners stay inside the hole (62% of the donut), so the box never
    // covers the ring. A long user name truncates.
    .frame(maxWidth: Self.donutSize * 0.49)
    .background(
      GlassSurfaceStyle.centerOverlayColor(
        glassEnabled: glassBackgroundEnabled,
        opacity: glassOpacity
      )
    )
    .clipShape(RoundedRectangle(cornerRadius: 8, style: .continuous))
    .allowsHitTesting(false)
  }

  /// User names stay as they are; the "Others", "Unattributed Used" and "Free" labels are ours.
  private func displayName(_ slice: DonutSlice) -> String {
    if case .user = slice.category { return slice.label }
    return AppLocalization.string(slice.label, language: language)
  }

  private var userSlices: [DonutSlice] {
    slices.filter {
      if case .user = $0.category { return true }
      return false
    }
  }

  private var selectedSlice: DonutSlice? {
    guard let selectedUser else { return nil }
    return slices.first {
      if case .user(let user) = $0.category { return user == selectedUser }
      return false
    }
  }

  private var focusSlice: DonutSlice? {
    if let hoveredSliceID, let hovered = slices.first(where: { $0.id == hoveredSliceID }) {
      return hovered
    }
    return selectedSlice
  }

  private var memorySummary: String {
    guard let stats else {
      return AppLocalization.string("Loading…", language: language)
    }
    return AppLocalization.formatted(
      "Used %@ / %@",
      language: language,
      MemoryFormat.size(stats.usedBytes),
      MemoryFormat.size(stats.totalBytes)
    )
  }

  private var selectionSubtitle: String {
    guard let slice = focusSlice else { return memorySummary }
    guard let stats else { return MemoryFormat.size(slice.bytes) }
    // Free memory is not part of used RAM, so it is compared against total RAM instead.
    if case .free = slice.category {
      return AppLocalization.formatted(
        "%@ / Total %@",
        language: language,
        MemoryFormat.size(slice.bytes),
        MemoryFormat.size(stats.totalBytes)
      )
    }
    return AppLocalization.formatted(
      "%@ / Used %@",
      language: language,
      MemoryFormat.size(slice.bytes),
      MemoryFormat.size(stats.usedBytes)
    )
  }

  private var centerValue: String {
    guard let stats else { return "--" }
    if let slice = focusSlice {
      return PopoverStyle.percentText(slice.fractionOfTotal)
    }
    let ratio = stats.totalBytes > 0 ? Double(stats.usedBytes) / Double(stats.totalBytes) : 0
    return PopoverStyle.percentText(ratio)
  }

  private var accessibilityValue: String {
    slices
      .map {
        AppLocalization.formatted(
          "%@ %@, %@",
          language: language,
          displayName($0),
          MemoryFormat.size($0.bytes),
          PopoverStyle.percentText($0.fractionOfTotal)
        )
      }
      .joined(separator: "; ")
  }

  private func shouldDim(_ slice: DonutSlice) -> Bool {
    guard let focused = focusSlice else { return false }
    return slice.id != focused.id
  }

  /// Writes state only when the hovered slice changes, not on every mouse move.
  private func setHoveredSlice(_ slice: DonutSlice?) {
    if hoveredSliceID != slice?.id {
      hoveredSliceID = slice?.id
    }
  }

  /// Leaving one row or segment can arrive after entering the next, so it only clears its own.
  private func setHover(_ slice: DonutSlice, isHovered: Bool) {
    if isHovered {
      setHoveredSlice(slice)
    } else if hoveredSliceID == slice.id {
      setHoveredSlice(nil)
    }
  }

  private func toggleSelection(at angle: Double?) {
    if let slice = DonutDataBuilder.sliceForSelection(angleValue: angle, in: slices) {
      toggleSelection(slice)
    }
  }

  private func toggleSelection(_ slice: DonutSlice) {
    guard case .user(let user) = slice.category else { return }
    onSelectUser(selectedUser == user ? nil : user)
  }

  private func validateSelection() {
    if selectedUser != nil, selectedSlice == nil {
      onSelectUser(nil)
    }
  }

  private func angleValue(at location: CGPoint, plotFrame: CGRect) -> Double? {
    guard !slices.isEmpty, plotFrame.width > 0, plotFrame.height > 0 else { return nil }

    let center = CGPoint(x: plotFrame.midX, y: plotFrame.midY)
    let dx = location.x - center.x
    let dy = location.y - center.y
    let radius = sqrt((dx * dx) + (dy * dy))
    let maxRadius = min(plotFrame.width, plotFrame.height) / 2
    guard maxRadius > 0 else { return nil }

    let radiusRatio = radius / maxRadius
    guard radiusRatio >= 0.62, radiusRatio <= 1.02 else { return nil }

    var angle = atan2(dx, -dy)
    if angle < 0 {
      angle += (Double.pi * 2)
    }

    let total = slices.reduce(0.0) { $0 + $1.angleValue }
    return (angle / (Double.pi * 2)) * total
  }
}

/// Reads the chart as one element with a value listing every slice, plus filter actions.
private struct UserChartAccessibility: ViewModifier {
  let value: String
  let users: [String]
  let selectedUser: String?
  let language: AppLanguage
  let onSelectUser: (String?) -> Void

  func body(content: Content) -> some View {
    content
      .accessibilityElement(children: .ignore)
      .accessibilityLabel("Memory by user")
      .accessibilityValue(value)
      .accessibilityActions {
        ForEach(users, id: \.self) { user in
          let isSelected = selectedUser == user
          Button {
            onSelectUser(isSelected ? nil : user)
          } label: {
            Text(
              verbatim: isSelected
                ? AppLocalization.string("Clear filter", language: language)
                : AppLocalization.formatted("Filter %@", language: language, user))
          }
        }
      }
  }
}
