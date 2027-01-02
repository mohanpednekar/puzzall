import Foundation
import PuzzallKit
import XCTest
@testable import Puzzall

final class DailyDifficultySelectionTests: XCTestCase {
    @MainActor
    func testSelectionIsScopedToVisibleLadderAndDay() {
        let selection = DailyDifficultySelection()
        let old = UUID(), current = UUID()
        let day = DayKey(year: 2027, month: 1, day: 2)
        let tomorrow = day.offset(by: 1)
        XCTAssertFalse(selection.isVisible(on: day))
        selection.appears(owner: old, day: day, current: .beginner)
        XCTAssertEqual(selection.chosen, .beginner)
        selection.pick(.expert, on: day, owner: old)
        XCTAssertEqual(selection.chosen, .expert, "A locked tier remains inspectable")
        selection.disappears(owner: old)
        XCTAssertFalse(selection.isVisible(on: day))
        selection.pick(.easy, on: day, owner: old)
        XCTAssertEqual(selection.chosen, .expert)
        selection.appears(owner: current, day: day, current: .medium)
        XCTAssertEqual(selection.chosen, .expert, "Return to the same day's selection")
        selection.disappears(owner: old)
        XCTAssertTrue(selection.isVisible(on: day), "An old view cannot dismiss its successor")
        selection.pick(.hard, on: day, owner: old)
        XCTAssertEqual(selection.chosen, .expert)
        selection.appears(owner: current, day: tomorrow, current: .easy)
        XCTAssertFalse(selection.isVisible(on: day))
        XCTAssertTrue(selection.isVisible(on: tomorrow))
        XCTAssertEqual(selection.chosen, .easy)
        selection.pick(.expert, on: day, owner: current)
        XCTAssertEqual(selection.chosen, .easy, "A prior day's menu cannot change today")
    }

    @MainActor
    func testAutomaticFlightAndArchiveSelectionAreIndependent() {
        let today = DailyDifficultySelection(), archive = DailyDifficultySelection()
        let day = DayKey(year: 2027, month: 1, day: 2)
        let yesterday = day.offset(by: -1)
        let owner = UUID(), archiveOwner = UUID()
        today.appears(owner: owner, day: day, current: .beginner)
        archive.appears(owner: archiveOwner, day: yesterday, current: .medium)
        today.isTransitioning = true
        today.pick(.expert, on: day, owner: owner)
        XCTAssertEqual(today.chosen, .beginner, "Manual selection cannot interrupt a clear flight")
        today.chosen = .easy
        today.isTransitioning = false
        today.pick(.hard, on: day, owner: owner)
        XCTAssertEqual(today.chosen, .hard)
        XCTAssertEqual(archive.chosen, .medium, "Archive has its own picker state")
    }

    func testTodayOrbitCentersOnlyUnusedViewportSpace() {
        XCTAssertEqual(CenteredLastSectionLayout.leadingSlack(available: 700, natural: 500), 100)
        XCTAssertEqual(CenteredLastSectionLayout.leadingSlack(available: 700, natural: 640), 30)
        XCTAssertEqual(CenteredLastSectionLayout.leadingSlack(available: 700, natural: 700), 0)
        XCTAssertEqual(CenteredLastSectionLayout.leadingSlack(available: 700, natural: 950), 0)
        XCTAssertEqual(CenteredLastSectionLayout.leadingSlack(available: 440, natural: 500), 0)
        XCTAssertEqual(CenteredLastSectionLayout.leadingSlack(available: 0, natural: 500), 0)
    }

    func testTodayMissionUsesIssuedOrderAndNeverDuplicatesContinue() {
        let order: [PuzzleKind] = [.sudoku, .futoshiki, .knightsTour, .sumCages, .loneNumbers]
        let all = Set(order)
        XCTAssertEqual(DailyOrbitMission.next(in: order, solved: [], saved: [], available: all,
                                              inContinueBar: nil),
                       .init(kind: .sudoku, resumes: false))
        XCTAssertEqual(DailyOrbitMission.next(in: order, solved: [.sudoku, .futoshiki, .knightsTour],
                                              saved: [], available: all, inContinueBar: nil),
                       .init(kind: .sumCages, resumes: false))
        XCTAssertEqual(DailyOrbitMission.next(in: order, solved: [.sudoku], saved: [.sumCages],
                                              available: all, inContinueBar: nil),
                       .init(kind: .sumCages, resumes: true))
        XCTAssertEqual(DailyOrbitMission.next(in: order, solved: [.sudoku], saved: [.sumCages],
                                              available: all, inContinueBar: .sumCages),
                       .init(kind: .futoshiki, resumes: false))
        XCTAssertNil(DailyOrbitMission.next(in: order, solved: all, saved: [.sudoku],
                                            available: all, inContinueBar: nil))
        XCTAssertNil(DailyOrbitMission.next(in: order, solved: [], saved: [.sudoku],
                                            available: [.sudoku], inContinueBar: .sudoku))
        XCTAssertNil(DailyOrbitMission.next(in: order, solved: [], saved: [.sudoku],
                                            available: [.maze], inContinueBar: nil),
                     "An inaccessible board or unissued puzzle is never suggested")
        XCTAssertEqual(DailyOrbitMission.next(in: order, solved: [], saved: [.sudoku],
                                              available: [.loneNumbers], inContinueBar: nil),
                       .init(kind: .loneNumbers, resumes: false))
    }
}
