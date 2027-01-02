import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = p => fs.readFileSync(new URL('../'+p, import.meta.url), 'utf8');
const root = read('ios/Puzzall/Views/Root/RootView.swift');
const bar = read('ios/Puzzall/Views/Root/TabBar.swift');

test('four primary destinations start with Today, keep Atlas distinct and preserve five route identities', () => {
  assert.match(bar, /static let nativeOrder: \[AppTab\] = \[\.today, \.expedition, \.worlds, \.league\]/);
  assert.match(bar, /static let routeOrder: \[AppTab\] = \[\.today, \.expedition, \.worlds, \.profile, \.league\]/);
  assert.match(bar, /self == \.profile \? nil : self/);
  assert.match(bar, /routeOrder\.filter \{ \$0 != \.profile \|\| selected == \.profile \}/);
  assert.match(bar, /var primaryIdentifier: String \{ "tab-\\\(rawValue\)" \}/);
  assert.match(root, /ForEach\(AppTab\.routeOrder, id: \\.self\)/);
  assert.match(root, /\.hidden\(!AppTab\.nativeVisibleRoutes\(selected: tab\)\.contains\(place\)\)/);
  assert.match(root, /GameStack\(path: path\(in: place\)/);
  assert.match(root, /\.environment\(\\\.shoulderTabActive, place == tab\)/);
  assert.match(root, /tabs\(hidesBar: isPlaying \|\| isProfile,/);
  assert.equal((root.match(/ForEach\(AppTab\.nativeVisibleRoutes\(selected: tab\), id:/g) || []).length, 0);
  assert.equal((root.match(/ForEach\(AppTab\.routeOrder, id:/g) || []).length, 1);
  assert.equal((root.match(/\.hidden\(!AppTab\.nativeVisibleRoutes\(selected: tab\)\.contains\(place\)\)/g) || []).length, 1);
  assert.doesNotMatch(root, /CosmicTabBar|hidesBar: true|navigationStyle|\.tabItem\s*\{|#available\(iOS (?:17|18|26\.0)/);
});

test('League is not Search: genuine guarded SDK27 prominent role and native accessory', () => {
  assert.match(root, /#if compiler\(>=6\.4\)[\s\S]*?if #available\(iOS 27\.0, \*\), place == \.league \{ return \.prominent \}[\s\S]*?#endif\s*return nil/);
  assert.match(root, /Tab\(value: place, role: nativeTabRole\(place\)\)/);
  assert.doesNotMatch(root, /role: \.search/);
  assert.match(root, /\.tabViewBottomAccessory\(isEnabled: cue != nil\)/);
  assert.doesNotMatch(bar, /CosmicTabBar|ConsolePanel|LeagueNavPill|GameNavigationStyle/);
  assert.match(root, /inlineCue: hasNativeAccessory \? nil : cue/);
  assert.match(root, /if place == tab, !hidesBar, let inlineCue/);
  assert.match(root, /readyDiscoveries = tab == \.worlds/);
  assert.match(root, /onAtlas: tab == \.worlds/);
  assert.match(root, /NativeResumeAccessory\.supported\(compact: widthClass == \.compact && !navigation\.isSide, typeSize: typeSize\)/);
});

test('Atlas uses its own tab, Profile uses visible headers with exact return route and no game reset', () => {
  assert.match(root, /case \.worlds: WorldsView\(openProfile: openProfile\)/);
  assert.match(root, /case \.expedition: ExpeditionView\(openAtlas: \{ choose\(\.worlds\) \}, openProfile: openProfile\)/);
  assert.match(root, /private func openProfile\(\) \{\s*guard tab != \.profile, games\[tab, default: \[\]\]\.isEmpty else \{ return \}\s*profileReturn = tab\s*choose\(\.profile\)/);
  assert.match(root, /private func closeProfile\(\) \{\s*guard tab == \.profile, games\[\.profile, default: \[\]\]\.isEmpty else \{ return \}\s*choose\(profileReturn\)/);
  for (const p of ['Today/TodayView.swift','League/LeagueView.swift','Worlds/WorldsView.swift','Worlds/AtlasView.swift','Expedition/ExpeditionView.swift','Expedition/DiscoveryFrontierView.swift']) {
    assert.match(read('ios/Puzzall/Views/'+p), /RootHeaderButton\.profile\(openProfile\)/, p);
  }
  const profile = read('ios/Puzzall/Views/Profile/ProfileView.swift');
  assert.match(profile, /TabScreen\(rootNavigationTitle: "Profile"\)/);
  assert.match(profile, /ToolbarItem\(placement: \.topBarLeading\) \{\s*Button\(action: closeProfile\)[\s\S]*?\.accessibilityIdentifier\("profile-close"\)/);
  assert.match(root, /\.toolbar\(rootNavigationTitle != nil \? \.visible/);
});


test('original native icons retain distinct accessible vector fallbacks and no retired style preference remains', () => {
  assert.match(root, /NativeTabArtwork\.image\(for: place,[\s\S]*?store\.currentDailyTier\(today\)[\s\S]*?contrast == \.increased/);
  assert.match(root, /Image\(uiImage: artwork\)\.renderingMode\(\.original\)/);
  assert.match(root, /if place == \.today \{[\s\S]*?store\.currentDailyTier\(today\)\.displayName[\s\S]*?Puzzle available/);
  assert.match(root, /if place == \.league && store\.league\.unseenResult != nil \{ return "Last week's result is in" \}/);
  assert.match(root, /\.accessibilityValue\(reminderValue\(for: place,/);
  const art = read('ios/Puzzall/Views/Root/NativeTabArtwork.swift');
  assert.match(art, /ImageRenderer\(content: artwork\(/);
  assert.match(art, /image\.withRenderingMode\(\.alwaysOriginal\)/);
  assert.match(art, /guard !increasedContrast/);
  assert.match(art, /private static let points: CGFloat = 30/);
  assert.match(art, /RadialGradient\(colors: \[art.glow.opacity\(selected \? 0.32 : 0.08\)/);
  assert.match(art, /\.saturation\(selected \? 1.16 : 1\)/);
  assert.match(art, /\.opacity\(selected \? 1 : 0.94\)/);
  assert.match(art, /case \.today:[\s\S]*?LevelBody\(level: level/);
  assert.match(art, /case \.expedition: emblem\(\.rocket/);
  assert.match(art, /case \.worlds: emblem\(\.world/);
  assert.match(art, /case \.league: emblem\(\.trophy/);
  assert.match(root, /Image\(asset\)\.renderingMode\(\.template\)/);
  assert.match(root, /place\.iconAsset\(selected: tab == place\)/);
  assert.match(root, /\.badge\(tabBadge\(place,/);
  for (const p of ['Root/RootView.swift','Root/TabBar.swift','Profile/ProfileView.swift']) {
    assert.doesNotMatch(read('ios/Puzzall/Views/'+p), /GameNavigationStyle|settings-nav-classic|settings-nav-liquid-glass|puzzall\.navigation\.style/);
  }
  assert.doesNotMatch(read('ios/Puzzall/DevMode/DevPanelView.swift'), /GameNavigationStyle|CosmicTabBar/);
  for (const icon of ['Today','Explore','Atlas','League']) {
    const vectors = ['','Selected'].map(state => {
      const dir = 'ios/Puzzall/Resources/Assets.xcassets/Nav'+icon+state+'.imageset/';
      const meta = JSON.parse(read(dir+'Contents.json'));
      assert.equal(meta.properties['template-rendering-intent'],'template');
      assert.equal(meta.properties['preserves-vector-representation'],true);
      assert.equal(meta.images[0].filename,'icon.svg');
      const svg = read(dir+'icon.svg');
      assert.match(svg,/viewBox="0 0 24 24"/);
      assert.doesNotMatch(svg, /#[0-9a-f]{3,8}|<image/);
      return svg;
    });
    assert.notEqual(vectors[0],vectors[1],icon);
  }
});

test('iPhone/iPad deployment floor is 26.0 in full and public projects while Watch and the portable package stay independent', () => {
  const full = read('ios/project.yml');
  const limited = read('ios/project-public.yml');
  assert.match(full, /deploymentTarget:\n    iOS: "26\.0"\n    watchOS: "10\.0"/);
  assert.match(limited, /deploymentTarget:\n    iOS: "26\.0"/);
  for (const project of [full, limited]) {
    assert.equal((project.match(/deploymentTarget:/g) || []).length, 1);
    assert.doesNotMatch(project, /IPHONEOS_DEPLOYMENT_TARGET|WATCHOS_DEPLOYMENT_TARGET/);
  }
  for (const target of ['Puzzall', 'PuzzallWidgets', 'PuzzallMessages', 'PuzzallTests', 'PuzzallUITests']) {
    assert.match(full, new RegExp('  '+target+':\\n    type: [^\\n]+\\n    platform: iOS\\n'));
  }
  for (const target of ['PuzzallWatch', 'PuzzallWatchWidgets', 'PuzzallWatchUITests']) {
    assert.match(full, new RegExp('  '+target+':\\n    type: [^\\n]+\\n    platform: watchOS\\n'));
  }
  assert.match(full, /  PuzzallTV:\n    type: application\n    platform: tvOS\n/);
  assert.match(read('PuzzallKit/Package.swift'), /platforms: \[\.iOS\(\.v17\), \.watchOS\(\.v10\), \.tvOS\(\.v17\), \.macOS\(\.v14\), \.visionOS\(\.v1\)\]/);
  assert.match(root, /if #available\(iOS 26\.1, \*\)/);
  assert.match(bar, /if #available\(iOS 26\.1, \*\) \{ return true \}/);
});

test('Today difficulty reuses one native accessory slot and one ladder-owned selection', () => {
  const ladder = read('ios/Puzzall/Views/Today/DailyLadder.swift');
  const today = read('ios/Puzzall/Views/Today/TodayView.swift');
  assert.match(root, /let showsNativeDifficulty = hasNativeAccessory && cue == nil && tab == \.today &&\s*todayDifficulty\.isVisible\(on: today\)/);
  assert.match(root, /cue: nativeCue\)/);
  assert.match(root, /case \.difficulty: DailyDifficultyAccessory\(day: today, selection: todayDifficulty\)/);
  assert.match(root, /\.environment\(\\\.usesNativeDailyPicker, showsNativeDifficulty\)/);
  assert.match(today, /DailyLadder\(day: today, reportsLaunchOrbit: true, showsTodayMission: true, sharedSelection: difficultySelection\)/);
  assert.match(ladder, /let showsPagePicker = sharedSelection == nil \|\| !usesNativeDailyPicker/);
  assert.match(ladder, /@Environment\(\\\.tabViewBottomAccessoryPlacement\)/);
  assert.match(ladder, /compact: placement == \.inline/);
  assert.match(ladder, /ViewThatFits\(in: \.horizontal\) \{\s*buttons\s*menu/);
  assert.match(ladder, /\.frame\(minWidth: minimumWidth, maxWidth: \.infinity, minHeight: 44\)/);
  assert.match(ladder, /self\.owner == owner, self\.day == day, !isTransitioning/);
  assert.match(ladder, /selection\.pick\(level, on: day, owner: selectionOwner\)/);
  assert.match(ladder, /if let owner \{ selection\.pick\(level, on: day, owner: owner\) \}/);
  assert.match(ladder, /\.highPriorityGesture\(\s*DragGesture\(minimumDistance: 24\)/);
  const model = ladder.slice(ladder.indexOf('final class DailyDifficultySelection'), ladder.indexOf('/// A day\'s daily ladder'));
  assert.doesNotMatch(model, /ProgressStore|tokenBank|Haptics\.shared|\.perform\(/);
  assert.match(read('ios/Puzzall/Views/Archive/ArchiveView.swift'), /DailyLadder\(day: day\)/);
});

test('Atlas keeps the shared account header action trailing even without the shoulder HUD', () => {
  for (const variant of ['WorldsView.swift', 'AtlasView.swift']) {
    const source = read('ios/Puzzall/Views/Worlds/'+variant);
    const header = source.slice(source.indexOf('TabHeader(title: "Atlas")'), source.indexOf('PuzzleSearchField(query: $query)'));
    assert.match(header, /if !shoulderHUD \{[\s\S]*?\.accessibilityIdentifier\("atlas-progress-count"\)\s*\}\s*RootHeaderButton\.profile\(openProfile\)/, variant);
    assert.equal((header.match(/RootHeaderButton\.profile\(openProfile\)/g) || []).length, 1, variant);
  }
  assert.match(root, /VStack\(alignment: \.trailing, spacing: 6\) \{ trailing \}/);
});
