//! The scene by itself: no canvas, no clock but the test's.

use super::*;

const SIZE: [f64; 2] = [800.0, 400.0];

/// The two ends of a scale.
fn ends(least: f64, most: f64) -> Vec<Notch> {
    let tick = |v: f64| Notch {
        of: 1,
        key: v.to_bits(),
        at: At::Value(v),
        text: v.to_string().into(),
        width: 0.0,
    };
    [least, most].map(tick).to_vec()
}

fn name(row: u64) -> Notch {
    Notch {
        of: 2,
        key: row,
        at: At::Row(row),
        text: row.to_string().into(),
        width: 14.0,
    }
}

/// Rows of two series piled up over a plot 750 by 370.
fn goal(path: &[u64], first: u64, rows: &[[f64; 2]], shape: Shape) -> Goal {
    let plot = [50.0, 0.0, 800.0, 370.0];
    let most = rows.iter().map(|v| v[0] + v[1]).fold(1.0, f64::max);
    let band = 750.0 / rows.len() as f64;
    let mut goal = Goal {
        path: path.to_vec(),
        shapes: vec![shape; 2],
        spots: Vec::new(),
        band,
        plot,
        outer: SIZE,
        domain: [0.0, most],
        numbers: None,
        ticks: ends(0.0, most),
        names: Vec::new(),
        under: vec![None, Some(0)],
        base: vec![370.0; 2],
        back: false,
    };
    for (i, v) in rows.iter().enumerate() {
        let center = 50.0 + band * (i as f64 + 0.5);
        let (low, high) = (goal.y(v[0]), goal.y(v[0] + v[1]));
        let (x, w) = (center - band * 0.35, band * 0.7);
        goal.names.push(name(first + i as u64));
        goal.spots.push(Spot {
            id: first + i as u64,
            center,
            values: v.to_vec(),
            rects: vec![[x, low, w, 370.0 - low, 0.0], [x, high, w, low - high, 4.0]],
        });
    }
    goal
}

fn months(shape: Shape) -> Goal {
    goal(&[], 1, &[[40.0, 30.0], [90.0, 60.0], [50.0, 20.0]], shape)
}

/// The second month's days: they add up to it.
fn days(shape: Shape) -> Goal {
    let days: Vec<_> = (0..30).map(|_| [3.0, 2.0]).collect();
    goal(&[2], 100, &days, shape)
}

fn run(scene: &mut Scene, ms: f64) {
    let mut left = ms;
    while left > 0.0 {
        scene.step(8.0_f64.min(left) / 1_000.0);
        left -= 8.0;
    }
}

/// Exactly the goal's marks, each where it belongs, and nothing moves.
fn rests(scene: &mut Scene, goal: &Goal) {
    for _ in 0..2_000 {
        if !scene.step(0.008) {
            break;
        }
    }
    assert!(!scene.step(0.008), "still moves");
    assert!(scene.folds.is_empty());
    let drawn: usize = goal.spots.iter().map(|s| s.has().count()).sum();
    assert_eq!(scene.marks.len(), drawn);
    for spot in &goal.spots {
        for (s, rect) in spot.has() {
            let is = scene.rect(spot.id, s).expect("the row's mark");
            for i in 0..4 {
                assert!((is[i] - rect[i]).abs() < 0.05, "{is:?} for {rect:?}");
            }
        }
    }
    assert_eq!(scene.names.len(), goal.spots.len());
    assert_eq!(scene.ticks.len(), goal.ticks.len());
}

fn opened(shape: Shape) -> Scene {
    let mut scene = Scene::default();
    scene.go(months(shape), true);
    scene.go(days(shape), false);
    scene
}

/// What the marks of `rows` cover, from their top to their bottom.
fn extent(scene: &Scene, series: usize) -> [f64; 2] {
    let marks = scene.marks.iter().filter(|m| m.series == series && !m.gone);
    marks.fold([f64::MAX, f64::MIN], |[a, b], m| {
        let p = m.body.p;
        [a.min(p[Y]), b.max(p[Y] + p[H])]
    })
}

#[test]
fn a_solved_step_is_two_half_steps() {
    for spring in [ACROSS, ALONG, FADE, SHAPE] {
        let (mut p, mut v) = (100.0, -20.0);
        Step::new(spring, 0.03).run(&mut p, &mut v, 7.0);
        let (mut q, mut u) = (100.0, -20.0);
        for _ in 0..2 {
            Step::new(spring, 0.015).run(&mut q, &mut u, 7.0);
        }
        assert!((p - q).abs() < 1e-9 && (v - u).abs() < 1e-9);
    }
}

#[test]
fn slices_fill_the_bar_they_come_from() {
    let bar = [10.0, 100.0, 40.0, 200.0, 4.0];
    let parts = slices(bar, &[1.0, 2.0, 1.0], 0.0, false);
    let sum: f64 = parts.iter().map(|r| r[3]).sum();
    assert!((sum - 200.0).abs() < 1e-9);
    assert!((parts[2][1] - 100.0).abs() < 1e-9 && parts[2][4] == 4.0);
    assert_eq!((parts[0][0], parts[0][2]), (10.0, 40.0));
    // Nothing in it is nothing to divide by.
    let none = slices(bar, &[0.0, 0.0], 0.0, false);
    assert!(none.iter().flatten().all(|v| v.is_finite()));
}

/// In the first frame an open bar is the bar it was.
#[test]
fn a_bar_opens_from_where_it_is() {
    let scene = opened(Shape::Bar);
    let bar = months(Shape::Bar).spots[1].rects.clone();
    for (s, rect) in bar.iter().enumerate() {
        let [top, bottom] = extent(&scene, s);
        assert!((top - rect[1]).abs() < 0.1, "{top} for {rect:?}");
        assert!((bottom - rect[1] - rect[3]).abs() < 0.1);
    }
}

#[test]
fn it_opens_and_closes_in_every_shape() {
    for shape in [Shape::Bar, Shape::Line, Shape::Area] {
        let mut scene = opened(shape);
        rests(&mut scene, &days(shape));
        scene.go(months(shape), false);
        rests(&mut scene, &months(shape));
    }
}

/// Turned around at any moment, it ends where it should and nothing
/// jumps: no edge moves more in a frame than a spring takes it.
#[test]
fn it_turns_around_at_any_moment() {
    for ms in [0.0, 40.0, 120.0, 250.0, 400.0, 700.0] {
        let mut scene = opened(Shape::Bar);
        run(&mut scene, ms);
        for goal in [months(Shape::Bar), days(Shape::Bar), months(Shape::Bar)] {
            let before: HashMap<_, _> = scene
                .marks
                .iter()
                .map(|m| ((m.row, m.series), m.body.p))
                .collect();
            scene.go(goal, false);
            for m in scene.marks.iter() {
                if let Some(p) = before.get(&(m.row, m.series)) {
                    assert_eq!(*p, m.body.p, "jumped at {ms} ms");
                }
            }
            run(&mut scene, ms);
        }
        rests(&mut scene, &months(Shape::Bar));
    }
}

/// How far from the middle of row 2, which opens, each bar is; those of the
/// rows beside it and those of its parts.
fn spread(scene: &Scene, parts: bool) -> Vec<((u64, usize), f64)> {
    let open = months(Shape::Bar).spot(2).unwrap().center;
    let all = scene.marks.iter().filter(|m| (m.row >= 100) == parts);
    let far = |m: &Mark| ((m.row, m.series), (m.body.center() - open).abs());
    all.map(far).collect()
}

/// Whoever turns back on the way sees it turn: no bar goes on where it no longer
/// belongs until its turn comes.
#[test]
fn a_change_of_mind_turns_what_is_on_its_way_at_once() {
    for ms in [180.0, 220.0, 280.0, 350.0] {
        let mut scene = Scene::default();
        scene.go(months(Shape::Bar), true);
        scene.go(days(Shape::Bar), false);
        run(&mut scene, ms);
        let turned = |scene: &mut Scene, parts: bool, out: bool| {
            // What it has of speed takes it on a bit.
            run(scene, 90.0);
            let before = spread(scene, parts);
            run(scene, 50.0);
            for (id, now) in spread(scene, parts) {
                let Some((_, was)) = before.iter().find(|(of, _)| *of == id) else {
                    continue;
                };
                let on = if out {
                    now >= was - 0.5
                } else {
                    now <= was + 0.5
                };
                assert!(on, "{id:?} goes on after {ms} ms: {was} to {now}");
            }
        };
        scene.go(months(Shape::Bar), false);
        turned(&mut scene, true, false);
        scene.go(days(Shape::Bar), false);
        turned(&mut scene, true, true);
        rests(&mut scene, &days(Shape::Bar));
    }
}

#[test]
fn it_changes_shape_on_the_way() {
    let mut scene = opened(Shape::Bar);
    run(&mut scene, 200.0);
    scene.go(days(Shape::Area), false);
    run(&mut scene, 100.0);
    scene.go(months(Shape::Area), false);
    run(&mut scene, 100.0);
    scene.go(months(Shape::Bar), false);
    rests(&mut scene, &months(Shape::Bar));
}

/// From the hours of a day straight to the months.
#[test]
fn it_closes_over_two_levels() {
    for shape in [Shape::Bar, Shape::Line] {
        let mut scene = opened(shape);
        rests(&mut scene, &days(shape));
        let hours = goal(&[2, 107], 500, &[[0.125, 0.1]; 24], shape);
        scene.go(hours.clone(), false);
        rests(&mut scene, &hours);
        scene.go(months(shape), false);
        rests(&mut scene, &months(shape));
        // And one after the other, the first not over yet.
        scene.go(days(shape), false);
        scene.go(hours, false);
        run(&mut scene, 900.0);
        scene.go(days(shape), false);
        run(&mut scene, 150.0);
        scene.go(months(shape), false);
        rests(&mut scene, &months(shape));
    }
}

#[test]
fn another_row_opens_while_one_closes() {
    let mut scene = opened(Shape::Bar);
    rests(&mut scene, &days(Shape::Bar));
    scene.go(months(Shape::Bar), false);
    run(&mut scene, 150.0);
    let other = goal(&[1], 300, &[[1.0, 1.0]; 31], Shape::Bar);
    scene.go(other.clone(), false);
    rests(&mut scene, &other);
}

/// Another order: the bars keep who they are and pass each other.
#[test]
fn rows_keep_their_marks_in_another_order() {
    let mut scene = Scene::default();
    scene.go(months(Shape::Bar), true);
    let mut turned = months(Shape::Bar);
    let centers: Vec<_> = turned.spots.iter().map(|s| s.center).collect();
    for (spot, center) in turned.spots.iter_mut().zip(centers.iter().rev()) {
        let by = center - spot.center;
        spot.center = *center;
        spot.rects.iter_mut().for_each(|r| r[0] += by);
    }
    scene.go(turned.clone(), false);
    run(&mut scene, 100.0);
    assert_eq!(scene.marks.len(), 6);
    rests(&mut scene, &turned);
}

#[test]
fn a_resize_or_less_motion_moves_nothing() {
    let mut scene = opened(Shape::Bar);
    run(&mut scene, 200.0);
    scene.go(months(Shape::Bar), true);
    assert!(!scene.step(0.008));
    rests(&mut scene, &months(Shape::Bar));
}

/// The same moment, whatever the frames were.
#[test]
fn where_it_is_does_not_depend_on_the_frames() {
    let (mut a, mut b) = (opened(Shape::Bar), opened(Shape::Bar));
    for _ in 0..40 {
        a.step(0.01);
    }
    for _ in 0..10 {
        b.step(0.04);
    }
    for m in a.marks.iter().filter(|m| !m.gone) {
        let other = b.rect(m.row, m.series).expect("the same marks");
        for (i, v) in other.iter().take(4).enumerate() {
            assert!((m.body.p[i] - v).abs() < 0.6, "{i}: {} {v}", m.body.p[i]);
        }
    }
}

/// 300 rounds of whatever a user may do, each cut short by the next.
#[test]
fn it_ends_right_whatever_came_before() {
    let mut seed = 20_260_101_u64;
    let mut random = move |n: u64| {
        seed ^= seed << 13;
        seed ^= seed >> 7;
        seed ^= seed << 17;
        seed % n
    };
    let shapes = [Shape::Bar, Shape::Line, Shape::Area];
    let mut scene = Scene::default();
    let (mut path, mut shape) = (Vec::<u64>::new(), Shape::Bar);
    let (mut beside, mut ranked) = (false, false);
    for round in 0..300 {
        for _ in 0..=random(6) {
            match random(7) {
                0 | 1 if path.len() < 2 => {
                    path.push(match path.last() {
                        None => 1 + random(3),
                        Some(month) => month * 100 + random(30),
                    });
                }
                0..=2 => {
                    path.pop();
                }
                3 => path.clear(),
                4 => shape = shapes[random(3) as usize],
                5 => beside = !beside,
                _ => ranked = !ranked,
            }
            scene.go(level(&path, shape, beside, ranked), random(40) == 0);
            run(&mut scene, random(500) as f64);
        }
        let goal = level(&path, shape, beside, ranked);
        rests(&mut scene, &goal);
        assert_eq!(scene.levels.len(), path.len(), "round {round}");
        assert_eq!(scene.goal.as_ref().map(|g| &g.path), Some(&path));
        for name in &scene.names {
            let spot = goal.spot(name.key).expect("a row's name");
            assert!((name.body.p[X] - spot.center).abs() < 0.05, "round {round}");
            assert!((name.room - 1.0).abs() < 1e-6, "round {round}");
        }
    }
}

fn level(path: &[u64], shape: Shape, beside: bool, ranked: bool) -> Goal {
    let mut all = match *path {
        [] => months(shape),
        [month] => goal(path, month * 100, &[[3.0, 2.0]; 30], shape),
        _ => goal(path, path[1] * 100, &[[0.12, 0.08]; 24], shape),
    };
    if beside {
        all.under = vec![None, None];
        for r in all.spots.iter_mut().flat_map(|s| s.rects.iter_mut()) {
            r[1] = 370.0 - r[3];
        }
    }
    if ranked {
        let centers: Vec<_> = all.spots.iter().map(|s| s.center).collect();
        for (spot, center) in all.spots.iter_mut().zip(centers.iter().rev()) {
            let by = center - spot.center;
            spot.center = *center;
            spot.rects.iter_mut().for_each(|r| r[0] += by);
        }
    }
    all
}

/// The open row's name fades, it is not there and gone in a frame.
#[test]
fn the_name_of_the_open_row_fades() {
    let mut scene = Scene::default();
    scene.go(months(Shape::Bar), true);
    scene.go(days(Shape::Bar), false);
    let mut was = 1.0;
    for _ in 0..200 {
        scene.step(0.008);
        let name = scene.names.iter().find(|t| t.key == 2);
        let is = name.map_or(0.0, |t| t.room * t.body.p[A]);
        assert!(was - is < 0.2, "{was} to {is}");
        was = is;
    }
    assert!(was < 0.02);
}

/// While it moves too, a name that shows is under its own row's marks
/// and touches no other.
#[test]
fn names_stay_with_their_rows_and_apart() {
    let mut scene = opened(Shape::Bar);
    for goal in [days(Shape::Bar), months(Shape::Bar)] {
        scene.go(goal, false);
        for _ in 0..200 {
            scene.step(0.008);
            let seen = |t: &&Tag| t.room * t.body.p[A] > 0.05;
            let shown: Vec<_> = scene.names.iter().filter(seen).collect();
            for (i, t) in shown.iter().enumerate() {
                if let Some([x, _, w, ..]) = scene.rect(t.key, 0) {
                    assert!((t.body.p[X] - x - w / 2.0).abs() < 1.0);
                }
                for o in shown.iter().skip(i + 1).filter(|o| !(o.gone && t.gone)) {
                    let apart = (t.body.p[X] - o.body.p[X]).abs();
                    let faint = o.body.p[A].min(t.body.p[A]) < 0.3;
                    assert!(faint || apart > 14.0, "{} {}", t.text, o.text);
                }
            }
        }
    }
}

const NONE: f64 = f64::NAN;

/// Rows by their ids, two series piled up from 0 either way, or as lines
/// each at its own value.
fn laid(path: &[u64], rows: &[(u64, [f64; 2])], shape: Shape) -> Goal {
    let plot = [50.0, 0.0, 800.0, 370.0];
    let pile = |v: &[f64; 2], up: bool| -> f64 {
        v.iter()
            .filter(|v| (**v > 0.0) == up && v.is_finite())
            .sum()
    };
    let most = rows.iter().map(|(_, v)| pile(v, true)).fold(1.0, f64::max);
    let least = rows.iter().map(|(_, v)| pile(v, false)).fold(0.0, f64::min);
    let band = 750.0 / rows.len() as f64;
    let mut goal = Goal {
        path: path.to_vec(),
        shapes: vec![shape; 2],
        spots: Vec::new(),
        band,
        plot,
        outer: SIZE,
        domain: [least, most],
        numbers: None,
        ticks: ends(0.0, most),
        names: Vec::new(),
        under: vec![None, Some(0)],
        base: vec![370.0; 2],
        back: false,
    };
    for (i, (id, v)) in rows.iter().enumerate() {
        let center = 50.0 + band * (i as f64 + 0.5);
        let mut from = [0.0; 2];
        let rects = v.iter().map(|v| {
            if !v.is_finite() {
                return [f64::NAN; 5];
            }
            if shape != Shape::Bar {
                return [center, goal.y(*v), 0.0, 0.0, 0.0];
            }
            let side = &mut from[usize::from(*v > 0.0)];
            let (a, b) = (goal.y(*side), goal.y(*side + v));
            *side += v;
            [
                center - band * 0.35,
                a.min(b),
                band * 0.7,
                (a - b).abs(),
                4.0,
            ]
        });
        let rects = rects.collect();
        goal.names.push(name(*id));
        goal.spots.push(Spot {
            id: *id,
            center,
            values: v.to_vec(),
            rects,
        });
    }
    goal
}

const YEAR: [(u64, [f64; 2]); 4] = [
    (1, [40.0, 30.0]),
    (2, [90.0, 60.0]),
    (3, [50.0, 20.0]),
    (4, [70.0, 45.0]),
];

fn inside(each: [f64; 2]) -> Goal {
    let rows: Vec<_> = (0..30).map(|i| (100 + i, each)).collect();
    laid(&[2], &rows, Shape::Bar)
}

/// How high both lines are, point by point; one without points is not.
fn lines_at(scene: &Scene) -> [Vec<f64>; 2] {
    [0, 1].map(|s| {
        let line = scene.line(s);
        let count = if line.ends().is_some() { 800 } else { 0 };
        (0..count).map(|x| line.at(f64::from(x))).collect()
    })
}

/// The farthest `b` is from `a`, which it may be a point beside: the
/// upright of a step has every height at one place.
fn farthest(a: &[Vec<f64>], b: &[Vec<f64>]) -> f64 {
    let off = |(a, b): (&Vec<f64>, &Vec<f64>)| {
        let off = |(v, near): (&f64, &[f64])| {
            let lo = near.iter().copied().fold(f64::MAX, f64::min);
            let hi = near.iter().copied().fold(f64::MIN, f64::max);
            (lo - v).max(v - hi)
        };
        let inner = b.iter().skip(2).zip(a.windows(5));
        inner.map(off).fold(0.0, f64::max)
    };
    a.iter().zip(b).map(off).fold(0.0, f64::max)
}

#[test]
fn only_a_sum_of_parts_that_go_its_way_cracks() {
    let is = |row: &[f64], parts: &[&[f64]]| cracks(row, parts.iter().copied(), |_| true);
    assert!(is(&[10.0], &[&[4.0], &[6.0]]));
    assert!(is(&[-10.0], &[&[-4.0], &[-6.0]]), "all below 0");
    assert!(
        is(&[10.0], &[&[4.0], &[NONE], &[6.0]]),
        "a missing part is 0"
    );
    // Up to half a percent of the row's value, either way.
    assert!(is(&[100.0], &[&[60.0], &[40.5]]));
    assert!(is(&[100.0], &[&[60.0], &[39.5]]));
    assert!(!is(&[100.0], &[&[60.0], &[40.6]]));
    assert!(!is(&[100.0], &[&[60.0], &[39.4]]));
    assert!(!is(&[50.0], &[&[60.0], &[40.0]]), "a mean");
    assert!(!is(&[2.0], &[&[5.0], &[-3.0]]), "of both signs");
    assert!(!is(&[0.0], &[&[5.0], &[6.0]]), "0 with parts");
    assert!(!is(&[0.0], &[&[5.0], &[-5.0]]));
    assert!(!is(&[NONE], &[&[5.0]]), "no value");
    assert!(!is(&[10.0], &[]), "no parts");
    assert!(!is(&[0.0], &[&[0.0]]), "no bar");
    // One series keeps the row whole; one that is not there does not.
    assert!(!is(&[10.0, 7.0], &[&[4.0, 7.0], &[6.0, 7.0]]));
    assert!(is(&[10.0, NONE], &[&[4.0, NONE], &[6.0, 0.0]]));
    // The two series may go either way.
    assert!(is(&[10.0, -5.0], &[&[4.0, -2.0], &[6.0, -3.0]]));
}

/// Parts that are not shares of the bar come out of the base line, not
/// out of the bar, which goes into it; and back the same way.
#[test]
fn a_row_that_is_no_sum_opens_and_closes_without_a_crack() {
    let mean = inside([90.0, 60.0]);
    let mut scene = Scene::default();
    let year = laid(&[], &YEAR, Shape::Bar);
    scene.go(year.clone(), true);
    scene.go(mean.clone(), false);
    for m in scene.marks.iter().filter(|m| m.row >= 100) {
        assert_eq!((m.body.p[Y], m.body.p[H]), (370.0, 0.0));
    }
    let row = scene.mark(2, 0).expect("it leaves, it is not cut");
    assert!(row.gone && row.body.p[H] > 100.0);
    rests(&mut scene, &mean);
    scene.go(year.clone(), false);
    assert!(scene.folds.is_empty());
    assert_eq!(scene.rect(2, 0).map(|r| r[3]), Some(0.0));
    rests(&mut scene, &year);
    // Turned around on the way, too.
    scene.go(mean.clone(), false);
    run(&mut scene, 180.0);
    scene.go(year.clone(), false);
    run(&mut scene, 90.0);
    scene.go(mean.clone(), false);
    rests(&mut scene, &mean);
}

/// From two levels in, one that is no sum keeps the whole way whole.
#[test]
fn it_closes_over_a_level_that_is_no_sum() {
    let year = laid(&[], &YEAR, Shape::Bar);
    for (days, hours) in [([3.0, 2.0], [3.0, 2.0]), ([90.0, 60.0], [3.75, 2.5])] {
        let mut scene = Scene::default();
        scene.go(year.clone(), true);
        scene.go(inside(days), true);
        let rows: Vec<_> = (0..24).map(|i| (500 + i, hours)).collect();
        scene.go(laid(&[2, 107], &rows, Shape::Bar), true);
        scene.go(year.clone(), false);
        assert!(scene.folds.is_empty());
        rests(&mut scene, &year);
    }
}

/// Below 0 it is the same upside down: the first part is the one at 0.
#[test]
fn a_bar_below_0_cracks_downward() {
    let rows = YEAR.map(|(id, [a, b])| (id, [-a, -b]));
    let year = laid(&[], &rows, Shape::Bar);
    let days = inside([-3.0, -2.0]);
    let mut scene = Scene::default();
    scene.go(year.clone(), true);
    scene.go(days.clone(), false);
    for (s, bar) in year.spots[1].has() {
        let [top, bottom] = extent(&scene, s);
        assert!((top - bar[1]).abs() < 0.1 && (bottom - bar[1] - bar[3]).abs() < 0.1);
        let first = scene.rect(100, s).expect("a part");
        assert!((first[1] - bar[1]).abs() < 0.1, "it is at the base");
    }
    rests(&mut scene, &days);
    scene.go(year.clone(), false);
    assert!(!scene.folds.is_empty());
    rests(&mut scene, &year);
}

#[test]
fn a_row_without_a_value_has_a_name_and_no_mark() {
    let mut rows = YEAR;
    let mut scene = Scene::default();
    for shape in [Shape::Bar, Shape::Line] {
        scene.go(laid(&[], &YEAR, shape), true);
        rows[2].1 = [NONE, 20.0];
        let one = laid(&[], &rows, shape);
        scene.go(one.clone(), false);
        rests(&mut scene, &one);
        rows[2].1 = [NONE; 2];
        let none = laid(&[], &rows, shape);
        scene.go(none.clone(), false);
        rests(&mut scene, &none);
        assert!(scene.names.iter().any(|t| t.key == 3 && t.room > 0.99));
        scene.go(laid(&[], &YEAR, shape), false);
        rests(&mut scene, &laid(&[], &YEAR, shape));
    }
}

/// New rows come out of the base line and old ones go into it; the others
/// make room.
#[test]
fn bars_come_out_of_the_base_line_and_go_into_it() {
    let mut scene = Scene::default();
    let year = laid(&[], &YEAR, Shape::Bar);
    scene.go(year.clone(), true);
    let rows = [YEAR[0], (9, [20.0, 10.0]), YEAR[1], YEAR[3]];
    let next = laid(&[], &rows, Shape::Bar);
    scene.go(next.clone(), false);
    assert_eq!(scene.rect(9, 0).map(|r| [r[1], r[3]]), Some([370.0, 0.0]));
    assert_eq!(scene.rect(3, 0), Some(year.spots[2].rects[0]));
    run(&mut scene, 700.0);
    let left = scene.rect(3, 0);
    assert!(left.is_none_or(|r| r[3] < 2.0), "{left:?}");
    rests(&mut scene, &next);
}

/// Changes that come faster than they end still get there: a wait that
/// began goes on, it does not begin again.
#[test]
fn a_change_every_moment_does_not_hold_the_bars_back() {
    let mut rows: Vec<_> = (1..=12).map(|id| (id, [20.0, 20.0])).collect();
    rows[0].1 = [90.0, 90.0];
    let mut scene = Scene::default();
    scene.go(laid(&[], &rows, Shape::Bar), true);
    // The last one waits the longest, and has a new value.
    rows[11].1 = [90.0, 20.0];
    for _ in 0..40 {
        rows.swap(1, 2);
        scene.go(laid(&[], &rows, Shape::Bar), false);
        run(&mut scene, 16.0);
    }
    let last = scene.rect(12, 0).expect("the last bar");
    assert!(last[3] > 150.0, "{last:?}");
}

/// A bar that changes sign goes through 0: it never lies across it.
#[test]
fn a_bar_changes_sign_through_0() {
    let rows = |v: f64| [(1, [v, NONE]), (2, [80.0, NONE]), (3, [-80.0, NONE])];
    let mut scene = Scene::default();
    scene.go(laid(&[], &rows(70.0), Shape::Bar), true);
    let down = laid(&[], &rows(-70.0), Shape::Bar);
    scene.go(down.clone(), false);
    let zero = down.zero();
    for _ in 0..200 {
        scene.step(0.004);
        let [_, y, _, h, _] = scene.rect(1, 0).expect("the bar");
        let across = (zero - y).min(y + h - zero);
        assert!(across < 0.1, "{across} on both sides");
    }
    rests(&mut scene, &down);
}

/// Bars about to be a line, and the bars a line becomes, have it along their
/// values' ends, upright or hanging: over the same scale no value moves.
#[test]
fn a_line_runs_along_the_ends_of_its_bars() {
    let rows = [(1, [70.0, NONE]), (2, [-40.0, NONE]), (3, [-80.0, NONE])];
    let all = [Shape::Line, Shape::Bar].map(|shape| laid(&[], &rows, shape));
    let mut scene = Scene::default();
    scene.go(all[1].clone(), true);
    for goal in &all {
        scene.go(goal.clone(), false);
        for i in 0..200 {
            scene.step(0.004);
            let line = scene.line(0);
            for spot in &goal.spots {
                let (is, to) = (line.at(spot.center), goal.y(spot.values[0]));
                assert!((is - to).abs() < 1.0, "{i}: {is} for {to}");
            }
        }
        rests(&mut scene, goal);
    }
}

#[test]
fn a_reversed_scale_has_its_values_from_the_top_down() {
    let mut goal = laid(&[], &YEAR, Shape::Bar);
    goal.domain = [100.0, 0.0];
    assert_eq!((goal.y(100.0), goal.y(0.0), goal.zero()), (370.0, 0.0, 0.0));
    goal.domain = [100.0, 20.0];
    assert_eq!(goal.zero(), 0.0, "0 is past its end");
}

/// What `nsh/base` draws through the same points.
#[test]
fn a_line_at_rest_is_the_one_the_base_draws() {
    let points = [[0.0, 10.0], [30.0, 70.0], [50.0, 40.0], [120.0, 45.0]];
    let of = |kind| {
        Curve::of(kind, false, points)
            .pieces(false)
            .expect("a line")
    };
    let (start, linear) = of(ChartCurve::Linear);
    assert_eq!(start, points[0]);
    assert_eq!(
        linear,
        points[1..]
            .iter()
            .map(|p| Piece::To(*p))
            .collect::<Vec<_>>()
    );
    let (_, steps) = of(ChartCurve::StepAfter);
    assert_eq!(
        steps[..2],
        [Piece::To([30.0, 10.0]), Piece::To([30.0, 70.0])]
    );
    assert_eq!(steps.len(), 6);
    let (_, bends) = of(ChartCurve::Natural);
    let Piece::Bend([c1, c2, end]) = bends[0] else {
        panic!("a cubic")
    };
    // The end is its own neighbor.
    assert_eq!((c1, end), ([5.0, 20.0], points[1]));
    let near = |a: [f64; 2], b: [f64; 2]| (a[0] - b[0]).abs() + (a[1] - b[1]).abs() < 1e-9;
    assert!(near(c2, [30.0 - 50.0 / 6.0, 70.0 - 30.0 / 6.0]));
    let Piece::Bend([c1, ..]) = bends[1] else {
        panic!("a cubic")
    };
    assert!(near(c1, [30.0 + 50.0 / 6.0, 70.0 + 30.0 / 6.0]));
}

/// On the way a line is drawn by its height: the same line.
#[test]
fn a_line_is_as_high_as_its_pieces() {
    let points = [[0.0, 10.0], [30.0, 70.0], [60.0, 40.0], [130.0, 45.0]];
    let curve = Curve::of(ChartCurve::Natural, false, points);
    let (mut from, pieces) = curve.pieces(false).expect("a line");
    for piece in pieces {
        let Piece::Bend([c1, c2, end]) = piece else {
            panic!("a cubic")
        };
        for i in 0..=20 {
            let (t, u) = (f64::from(i) / 20.0, 1.0 - f64::from(i) / 20.0);
            let [x, y] = [0, 1].map(|n| {
                u * u * u * from[n]
                    + 3.0 * u * u * t * c1[n]
                    + 3.0 * u * t * t * c2[n]
                    + t * t * t * end[n]
            });
            assert!((curve.at(x) - y).abs() < 0.01, "{} for {y}", curve.at(x));
        }
        from = end;
    }
    let steps = Curve::of(ChartCurve::StepAfter, false, points);
    assert_eq!((steps.at(29.9), steps.at(30.1)), (10.0, 70.0));
    let linear = Curve::of(ChartCurve::Linear, false, points);
    assert_eq!(linear.at(15.0), 40.0);
    assert_eq!((linear.at(-5.0), linear.at(500.0)), (10.0, 45.0));
}

/// Whatever happens to a line, it is where it was in the next moment:
/// other values, rows that come and go, another order, another curve, a
/// row that opens and closes.
#[test]
fn a_line_never_jumps() {
    let mut other = YEAR.map(|(id, [a, b])| (id, [b, a]));
    other[1].1 = [10.0, 95.0];
    let turned = [YEAR[3], YEAR[1], YEAR[0], YEAR[2]];
    let fewer = [YEAR[0], YEAR[2], YEAR[3]];
    let more = [
        (8, [9.0, 5.0]),
        YEAR[0],
        YEAR[1],
        (9, [99.0, 3.0]),
        YEAR[2],
        YEAR[3],
        (7, [60.0, 60.0]),
    ];
    let days: Vec<_> = (0..30_u32)
        .map(|i| (100 + u64::from(i), [f64::from(i * 7 % 11), 3.0]))
        .collect();
    let curves = [
        ChartCurve::Natural,
        ChartCurve::Linear,
        ChartCurve::StepAfter,
    ];
    for (kind, next) in curves.into_iter().zip([1, 2, 0]) {
        let look = |kind| Look {
            curves: vec![kind; 2],
            gap: 0.0,
        };
        let goals = [
            laid(&[], &other, Shape::Line),
            laid(&[], &turned, Shape::Line),
            laid(&[], &fewer, Shape::Line),
            laid(&[], &more, Shape::Area),
            laid(&[], &YEAR, Shape::Line),
            laid(&[2], &days, Shape::Line),
            laid(&[], &YEAR, Shape::Line),
        ];
        for pause in [40.0, 220.0, 3_000.0] {
            let mut scene = Scene::default();
            scene.look(look(kind), true);
            scene.go(laid(&[], &YEAR, Shape::Line), true);
            for goal in &goals {
                let was = lines_at(&scene);
                scene.go(goal.clone(), false);
                let off = farthest(&was, &lines_at(&scene));
                assert!(off < 1.5, "{off} at once, {kind:?} after {pause} ms");
                run(&mut scene, pause);
            }
            let was = lines_at(&scene);
            scene.look(look(curves[next]), false);
            let off = farthest(&was, &lines_at(&scene));
            assert!(off < 1.5, "{off} for another curve");
            rests(&mut scene, &goals[6]);
            assert!(scene.line(0).pieces(false).is_some());
        }
    }
}

/// A point that has left holds and bends the line no more, which is not
/// seen: in no millisecond does it go farther than its springs take it.
#[test]
fn a_lines_ends_do_not_jump() {
    let seen = |scene: &Scene| {
        scene
            .line(0)
            .ends()
            .map(|e| e.map(|x| x.clamp(50.0, 800.0)))
    };
    let mut scene = opened(Shape::Line);
    for goal in [None, Some(months(Shape::Line))] {
        if let Some(goal) = goal {
            scene.go(goal, false);
        }
        for ms in 0..2_000 {
            let was = seen(&scene).expect("a line");
            scene.step(0.001);
            let is = seen(&scene).expect("a line");
            let off = (was[0] - is[0]).abs().max((was[1] - is[1]).abs());
            assert!(off < 8.0, "{off} after {ms} ms");
        }
    }
    rests(&mut scene, &months(Shape::Line));
}

/// How far each line is from the curve `goal` has at rest.
fn from_goal(scene: &Scene, goal: &Goal) -> f64 {
    let mut rest = Scene::default();
    rest.look(scene.look.clone(), true);
    rest.go(goal.clone(), true);
    // Beside the plot nobody sees it.
    let seen = |scene: &Scene| lines_at(scene).map(|all| all[50..].to_vec());
    farthest(&seen(&rest), &seen(scene))
}

/// Points that leave a line are on it by the end, and bend it otherwise than it
/// does without them: once everything is where it goes, no bend is left that
/// goes only when the points do.
#[test]
fn a_line_has_its_own_curve_when_its_points_are_there() {
    let year = wide(laid(&[], &YEAR, Shape::Line));
    let weeks = [(100, 3.0), (101, 1.0), (102, 2.0), (103, 4.0), (104, 1.5)];
    let weeks = weeks.map(|(id, share)| (id, [90.0, 60.0].map(|v| v * share / 11.5)));
    let weeks = wide(laid(&[2], &weeks, Shape::Line));
    let fewer = wide(laid(&[], &[YEAR[0], YEAR[1], YEAR[3]], Shape::Line));
    for kind in [
        ChartCurve::Natural,
        ChartCurve::Linear,
        ChartCurve::StepAfter,
    ] {
        for to in [&weeks, &year, &fewer, &year] {
            let mut scene = Scene::default();
            let from = if to == &year { &weeks } else { &year };
            let curves = vec![kind; 2];
            scene.look(Look { curves, gap: 0.0 }, true);
            scene.go(from.clone(), true);
            scene.go(to.clone(), false);
            // The upright of a step is a whole step off until it is there.
            let there = if kind == ChartCurve::StepAfter {
                460
            } else {
                400
            };
            let mut before = lines_at(&scene);
            for ms in (4..=700).step_by(4) {
                scene.step(0.004);
                let now = lines_at(&scene);
                if kind != ChartCurve::StepAfter {
                    let off = farthest(&before, &now);
                    assert!(off < 6.0, "{kind:?}: {off} in a moment, after {ms} ms");
                }
                if ms >= there && ms % 20 == 0 {
                    let off = from_goal(&scene, to);
                    assert!(off < 1.2, "{kind:?}: {off} from its place after {ms} ms");
                }
                before = now;
            }
        }
    }
}

/// How sharp the sharpest bend of either line is, over 8 points.
fn sharpest(scene: &Scene) -> f64 {
    let bends = lines_at(scene).into_iter().flat_map(|all| {
        let bend = move |x: usize| (all[x + 4] - 2.0 * all[x] + all[x - 4]).abs() / 4.0;
        (56..794).map(bend)
    });
    bends.fold(0.0, f64::max)
}

/// A curve has no corner on its way, neither where the points that go have been
/// nor where the ones that stay end.
#[test]
fn a_curve_stays_smooth_while_a_row_opens_and_closes() {
    let months = [
        [342.0, 78.0],
        [289.0, 147.0],
        [256.0, 140.0],
        [202.0, 286.0],
        [367.0, 189.0],
        [346.0, 197.0],
        [271.0, 196.0],
        [277.0, 198.0],
    ];
    let weeks = [
        [82.0, 51.0],
        [43.0, 8.0],
        [29.0, 38.0],
        [87.0, 34.0],
        [15.0, 9.0],
    ];
    let months: Vec<_> = (1..).zip(months).collect();
    let weeks: Vec<_> = (100..).zip(weeks).collect();
    let year = wide(laid(&[], &months, Shape::Line));
    let inner = wide(laid(&[3], &weeks, Shape::Line));
    // At rest neither is sharper than 0.15.
    for (from, to, turns) in [
        (&year, &inner, false),
        (&inner, &year, false),
        (&year, &inner, true),
        (&inner, &year, true),
    ] {
        let mut scene = Scene::default();
        scene.go(from.clone(), true);
        scene.go(to.clone(), false);
        for ms in (5..=700).step_by(5) {
            scene.step(0.005);
            if turns && ms == 90 {
                scene.go(from.clone(), false);
            }
            let is = sharpest(&scene);
            let most = match ms {
                // The points of a small row lie close.
                _ if turns && ms < 300 => 1.2,
                0..100 => 0.6,
                100..200 => 0.28,
                _ => 0.25,
            };
            assert!(is < most, "{is} after {ms} ms, turns {turns}");
        }
    }
}

/// As a chart lays its rows out where it has no bars.
fn wide(mut goal: Goal) -> Goal {
    let [left, _, right, _] = goal.plot;
    let step = (right - left) / (goal.spots.len() - 1) as f64;
    for (i, spot) in goal.spots.iter_mut().enumerate() {
        spot.center = left + step * i as f64;
        spot.rects.iter_mut().for_each(|r| r[X] = spot.center);
    }
    goal
}

/// The rows beside an open one come back from beyond the plot with speed. The
/// line does not swing off the plot's edges then, where its labels are.
#[test]
fn a_line_that_closes_goes_from_edge_to_edge() {
    let year = wide(laid(&[], &YEAR, Shape::Line));
    let days: Vec<_> = (0..12).map(|i| (100 + i, [8.0, 5.0])).collect();
    let days = wide(laid(&[2], &days, Shape::Line));
    for ms in [150.0, 400.0, 2_000.0] {
        let mut scene = Scene::default();
        scene.go(year.clone(), true);
        for (goal, ms) in [(&days, ms), (&year, 2_000.0)] {
            scene.go(goal.clone(), false);
            for at in 0..(ms * 0.12) as usize {
                scene.step(1.0 / 120.0);
                let [first, last] = scene.line(0).ends().expect("a line");
                let there = first <= goal.plot[0] + 0.01 && last >= goal.plot[2] - 0.01;
                assert!(there, "{ms} ms, frame {at}: {first} to {last}");
            }
        }
        rests(&mut scene, &year);
    }
}

/// The same, of its heights.
#[test]
fn a_line_does_not_jump_when_a_point_is_gone() {
    let mut scene = Scene::default();
    let year = laid(&[], &YEAR, Shape::Line);
    scene.go(year.clone(), true);
    let fewer = laid(&[], &[YEAR[0], YEAR[2], YEAR[3]], Shape::Line);
    for goal in [fewer, year] {
        scene.go(goal, false);
        for ms in 0..1_500 {
            let was = lines_at(&scene);
            scene.step(0.001);
            let off = farthest(&was, &lines_at(&scene));
            assert!(off < 2.5, "{off} after {ms} ms");
        }
    }
}

/// In another order the places of a line keep their points: none passes
/// another, and each name fades where it is.
#[test]
fn the_points_of_a_line_do_not_pass_each_other() {
    let mut scene = Scene::default();
    scene.go(laid(&[], &YEAR, Shape::Line), true);
    let turned = laid(&[], &[YEAR[3], YEAR[1], YEAR[0], YEAR[2]], Shape::Line);
    scene.go(turned.clone(), false);
    for _ in 0..60 {
        scene.step(0.008);
        for (place, spot) in turned.spots.iter().enumerate() {
            let x = scene.mark(spot.id, 0).expect("a point").body.center();
            assert!((x - turned.spots[place].center).abs() < 0.01);
        }
    }
    rests(&mut scene, &turned);
}

/// Whole segments, as many as fit best, the last one's end the bar's.
#[test]
fn at_rest_every_segment_is_whole() {
    let gap = 2.0;
    for (long, count) in [(3.0, 1), (6.0, 1), (14.0, 2), (100.0, 13), (301.0, 38)] {
        let bricks = Bricks::at(pitch(long, gap), 0.0).cut(long, gap);
        assert_eq!(bricks.len(), count, "{long}");
        let each = (long - gap * (count as f64 - 1.0)) / count as f64;
        for (i, [from, to]) in bricks.iter().enumerate() {
            assert!((from - i as f64 * (each + gap)).abs() < 1e-6);
            assert!((to - from - each).abs() < 1e-6, "{long}: {i}");
        }
    }
}

fn segmented(goal: Goal) -> Scene {
    let mut scene = Scene::default();
    scene.look(
        Look {
            curves: Vec::new(),
            gap: 2.0,
        },
        true,
    );
    scene.go(goal, true);
    scene
}

/// A bar that grows uncovers its segments: from one frame to the next none
/// of them moves by more than its end does.
#[test]
fn no_segment_jumps_while_a_bar_grows() {
    let rows = |v: f64| [(1, [v, NONE]), (2, [100.0, NONE])];
    let mut scene = segmented(laid(&[], &rows(20.0), Shape::Bar));
    for v in [90.0, 15.0] {
        scene.go(laid(&[], &rows(v), Shape::Bar), false);
        let cut = |scene: &Scene| scene.segments(scene.mark(1, 0).expect("the bar"));
        let mut was = cut(&scene);
        for _ in 0..400 {
            scene.step(0.002);
            let is = cut(&scene);
            for (a, b) in was.iter().zip(&is) {
                assert!((a[0] - b[0]).abs() < 1.5, "{a:?} to {b:?}");
            }
            assert!(was.len().abs_diff(is.len()) <= 1);
            was = is;
        }
    }
}

/// The parts of a segmented bar have its segments to begin with, and
/// their own once they are bars.
#[test]
fn a_segmented_bar_cracks_in_its_own_segments() {
    let year = laid(&[], &YEAR, Shape::Bar);
    let days = inside([3.0, 2.0]);
    let mut scene = segmented(year.clone());
    let bar = scene.mark(2, 0).expect("the bar").clone();
    let whole: f64 = scene.segments(&bar).iter().map(|[a, b]| b - a).sum();
    scene.go(days.clone(), false);
    let base = bar.body.p[Y] + bar.body.p[H];
    let pitch = bar.bricks.pitch.p;
    let mut sum = 0.0;
    for m in scene.marks.iter().filter(|m| m.series == 0 && m.row >= 100) {
        for [from, to] in scene.segments(m) {
            let up = base - m.body.p[Y] - m.body.p[H];
            let within = (up + from + 1e-6).rem_euclid(pitch) + (to - from);
            assert!(within < pitch - 2.0 + 0.01 || to - from < 0.06, "{within}");
            sum += to - from;
        }
    }
    assert!((sum - whole).abs() < 2.0, "{sum} for {whole}");
    rests(&mut scene, &days);
    for m in &scene.marks {
        let each = scene.segments(m);
        let end = each.last().map(|[_, to]| *to).unwrap_or_default();
        assert!((end - m.body.p[H]).abs() < 0.1);
        let long: Vec<f64> = each.iter().map(|[a, b]| b - a).collect();
        assert!(long.iter().all(|l| (l - long[0]).abs() < 0.1), "{long:?}");
    }
    scene.go(year.clone(), false);
    rests(&mut scene, &year);
    assert_eq!(
        scene.segments(scene.mark(2, 0).expect("the bar")).len(),
        scene.segments(&bar).len()
    );
}

/// On its side the base is at the left, the first row at the top, and
/// what is at a bar's end stays there.
#[test]
fn rows_that_run_down_are_the_scene_on_its_side() {
    let canvas = [60.0, 10.0, 460.0, 310.0];
    let side = Face::Side(500.0);
    let [left, top, right, bottom] = side.plot(canvas);
    assert_eq!([left, top, right, bottom], [10.0, 40.0, 310.0, 440.0]);
    // The first row's place at 0, then the last one's at the most.
    assert_eq!(side.point([left, bottom]), [canvas[0], canvas[1]]);
    assert_eq!(side.point([right, top]), [canvas[2], canvas[3]]);
    // A bar of the first row, 100 long and 20 thick.
    let bar = side.rect([left, bottom - 100.0, 20.0, 100.0]);
    assert_eq!(bar, [60.0, 10.0, 100.0, 20.0]);
    // Round at its end: the top two of the scene are the right two here.
    assert_eq!(side.corners([4.0, 4.0, 0.0, 0.0]), [0.0, 4.0, 4.0, 0.0]);
    let up = Face::Upright;
    assert_eq!(up.rect(bar), bar);
    assert_eq!(
        (up.plot(canvas), up.point([1.0, 2.0])),
        (canvas, [1.0, 2.0])
    );
}

/// 300 rounds of whatever the data may do, each cut short by the next.
#[test]
fn it_ends_right_whatever_the_data_did() {
    let mut seed = 20_261_231_u64;
    let mut random = move |n: u64| {
        seed ^= seed << 13;
        seed ^= seed >> 7;
        seed ^= seed << 17;
        seed % n
    };
    let shapes = [Shape::Bar, Shape::Line, Shape::Area];
    let curves = [
        ChartCurve::Natural,
        ChartCurve::Linear,
        ChartCurve::StepAfter,
    ];
    let mut scene = Scene::default();
    let mut rows = YEAR.to_vec();
    let (mut shape, mut open) = ([Shape::Bar; 2], None::<(u64, f64)>);
    let mut next = 10;
    for round in 0..300 {
        let mut goal = mixed(&[], &rows, shape);
        for _ in 0..=random(6) {
            let at = random(rows.len() as u64) as usize;
            match random(10) {
                0 if rows.len() > 2 && open.is_none() => {
                    rows.remove(at);
                }
                1 if rows.len() < 12 && open.is_none() => {
                    next += 1;
                    rows.insert(at, (next, [random(90) as f64, random(90) as f64]));
                }
                2 if open.is_none() => rows.rotate_left(at),
                3 if open.is_none() => rows[at].1[0] *= -1.0,
                4 if open.is_none() => rows[at].1[1] = NONE,
                5 => shape[random(2) as usize] = shapes[random(3) as usize],
                6 => {
                    let curves = vec![curves[random(3) as usize]; 2];
                    let gap = random(2) as f64 * 2.0;
                    scene.look(Look { curves, gap }, random(10) == 0);
                }
                7 | 8 => {
                    // Its parts add up, or are as large as it is.
                    open = match open {
                        None => Some((rows[at].0, [1.0, 20.0][random(2) as usize])),
                        Some(_) => None,
                    };
                }
                _ if open.is_none() => rows[at].1 = [random(90) as f64, random(90) as f64],
                _ => {}
            }
            goal = match open {
                None => mixed(&[], &rows, shape),
                Some((id, times)) => {
                    let row = rows.iter().find(|r| r.0 == id).expect("the open row");
                    let part = row.1.map(|v| v / 20.0 * times);
                    let kids: Vec<_> = (0..20).map(|i| (id * 1_000 + i, part)).collect();
                    mixed(&[id], &kids, shape)
                }
            };
            let bent = [0, 1].map(|s| scene.shape(s)[0] > 0.01);
            let was = lines_at(&scene);
            let still = random(40) == 0;
            scene.go(goal.clone(), still);
            let is = lines_at(&scene);
            for s in (0..2).filter(|s| bent[*s] && !still) {
                let off = farthest(&was[s..=s], &is[s..=s]);
                assert!(off < 2.0, "round {round}, series {s}: {off}");
            }
            run(&mut scene, random(500) as f64);
        }
        rests(&mut scene, &goal);
        assert_eq!(scene.left.p, 0.0, "round {round}");
    }
}

/// `rows` with a shape for each series: a line through the second one's values
/// themselves, whatever the first one is.
fn mixed(path: &[u64], rows: &[(u64, [f64; 2])], shapes: [Shape; 2]) -> Goal {
    let [first, second] = shapes;
    let mut goal = laid(path, rows, first);
    if first != second {
        let other = laid(path, rows, second);
        for (spot, from) in goal.spots.iter_mut().zip(other.spots) {
            spot.rects[1] = from.rects[1];
        }
    }
    goal.shapes = shapes.to_vec();
    goal
}

/// Bars that crack beside a line that does not: each does as it would alone,
/// and the row has its name under the bar.
#[test]
fn bars_open_and_close_beside_a_line() {
    let of = |path: &[u64], rows: &[(u64, [f64; 2])]| mixed(path, rows, [Shape::Bar, Shape::Line]);
    let year = of(&[], &YEAR);
    let kids = |part: [f64; 2]| (0..30).map(|i| (200 + i, part)).collect::<Vec<_>>();
    let [bar, line] = YEAR[1].1;
    // The line's parts are means of it, which keeps no bar from cracking.
    for (part, sums) in [([bar / 30.0, line], true), ([bar, line], false)] {
        let days = of(&[YEAR[1].0], &kids(part));
        let mut scene = Scene::default();
        scene.go(year.clone(), true);
        scene.go(days.clone(), false);
        let born = scene.rect(200, 0).expect("a part");
        assert_eq!(born[H] > 0.0, sums, "out of the bar, or of the base line");
        for goal in [None, Some(&year)] {
            if let Some(goal) = goal {
                scene.go(goal.clone(), false);
            }
            for _ in 0..400 {
                let was = lines_at(&scene);
                scene.step(0.004);
                let off = farthest(&was[1..], &lines_at(&scene)[1..]);
                assert!(off < 30.0, "{off}");
            }
            rests(&mut scene, goal.unwrap_or(&days));
        }
    }
}

/// One series changes its shape, the other is as it was.
#[test]
fn a_series_changes_its_shape_alone() {
    let mut scene = Scene::default();
    scene.go(mixed(&[], &YEAR, [Shape::Bar, Shape::Bar]), true);
    let bars = |scene: &Scene| {
        let marks = scene.marks.iter().filter(|m| m.series == 0);
        marks.map(|m| m.body.p).collect::<Vec<_>>()
    };
    let was = bars(&scene);
    let next = mixed(&[], &YEAR, [Shape::Bar, Shape::Area]);
    scene.go(next.clone(), false);
    run(&mut scene, 150.0);
    assert_eq!(bars(&scene), was);
    assert_eq!(scene.shape(0), [0.0, 0.0]);
    let [curve, area] = scene.shape(1);
    assert!((0.05..0.95).contains(&curve) && curve == area);
    rests(&mut scene, &next);
}

/// Without a move, everything is what it would have come to rest as.
#[test]
fn what_is_shown_at_once_is_what_it_would_come_to() {
    for shapes in [[Shape::Bar; 2], [Shape::Bar, Shape::Line], [Shape::Area; 2]] {
        let mut rows = YEAR.to_vec();
        (rows[0].1[0], rows[2].1[1]) = (-30.0, NONE);
        let goal = mixed(&[], &rows, shapes);
        let mut slow = Scene::default();
        slow.look(
            Look {
                curves: Vec::new(),
                gap: 2.0,
            },
            true,
        );
        slow.go(mixed(&[], &YEAR, shapes), true);
        let mut fast = Scene::default();
        fast.look(
            Look {
                curves: Vec::new(),
                gap: 2.0,
            },
            true,
        );
        slow.go(goal.clone(), false);
        rests(&mut slow, &goal);
        fast.go(goal.clone(), true);
        rests(&mut fast, &goal);
        let all = |scene: &Scene| {
            let of = |m: &Mark| (m.row, m.series, m.falls, scene.segments(m).len());
            scene.marks.iter().map(of).collect::<Vec<_>>()
        };
        assert_eq!(all(&slow), all(&fast));
        assert_eq!(slow.names.len(), fast.names.len());
    }
}

/// Rows from right to left, and an area's lower edge, from its other end.
#[test]
fn a_line_is_drawn_from_its_first_row() {
    let points = [[0.0, 10.0], [30.0, 70.0], [50.0, 40.0]];
    let of = |back, around| {
        let curve = Curve::of(ChartCurve::StepAfter, back, points);
        let (from, all) = curve.pieces(around).expect("a line");
        let ends = all.iter().map(|p| match p {
            Piece::To(to) => *to,
            Piece::Bend(_) => panic!("a step"),
        });
        std::iter::once(from).chain(ends).collect::<Vec<_>>()
    };
    let there = of(false, false);
    assert_eq!(there[1], [30.0, 10.0]);
    // Its first row is the one at the right: that value lasts up to the next.
    let back = of(true, false);
    assert_eq!(back[..2], [[50.0, 40.0], [30.0, 40.0]]);
    for (drawn, back) in [(there, false), (back, true)] {
        let mut around = of(back, true);
        around.reverse();
        assert_eq!(around, drawn);
    }
    let left = Curve::of(ChartCurve::StepAfter, true, points);
    assert_eq!(left.at(10.0), 70.0);
}
