const el = (id) => document.getElementById(id)
function put(id, s) {
  const e = el(id)
  if (e.textContent !== s) e.textContent = s
}
function slider(id, unit = ' A') {
  const input = el(id)
  return () => {
    const value = input.valueAsNumber
    const label = input.previousElementSibling
    if (label.value !== value + unit) label.value = value + unit
    return value
  }
}
const { abs, min, max, PI, hypot, cos, sin, sqrt, atan2, exp } = Math,
  T = 2 * PI,
  ink = '#263138',
  paper = '#fffff8',
  red = '#ce351e',
  blue = '#285991'
const clamp = (a, b, c) => max(b, min(a, c)),
  reduce = matchMedia('(prefers-reduced-motion:reduce)')
// Each drawing sleeps once it settles. A control can wake it again.
function animate(draw) {
  let pending = false,
    last
  function tick(t) {
    const dt = clamp((t - last) / 1000, 0.001, 0.05)
    last = t
    pending = false
    function ease(from, to, rate = 33) {
      if (reduce.matches || abs(from - to) < 0.001) return to
      pending = true
      return to + (from - to) * exp(-dt * rate)
    }
    if (draw(dt, ease) || pending) {
      pending = true
      requestAnimationFrame(tick)
    }
  }
  function wake() {
    if (!pending) {
      pending = true
      last = performance.now() - 12
      requestAnimationFrame(tick)
    }
  }
  wake()
  return wake
}
let seed = 74,
  c
function rand() {
  return (seed = (seed * 16807) % 2147483647) / 2147483647
}
function surface(w, h, draw) {
  let s = document.createElement('canvas')
  s.width = 2 * w
  s.height = 2 * h
  let old = c
  c = s.getContext('2d')
  c.setTransform(2, 0, 0, 2, w, h)
  draw()
  c = old
  return s
}
function begin(id) {
  let s = el(id),
    w = s.width,
    h = s.height
  s.width *= 2
  s.height *= 2
  return () => {
    c = s.getContext('2d')
    c.setTransform(2, 0, 0, 2, w, h)
    c.clearRect(-w / 2, -h / 2, w, h)
  }
}
function at(x, y, a, fn, k = 1) {
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.scale(k, k)
  fn()
  c.restore()
}
function stamp(im, x = 0, y = 0, a = 0, k = 1) {
  at(
    x,
    y,
    a,
    () => c.drawImage(im, -im.width / 4, -im.height / 4, im.width / 2, im.height / 2),
    k,
  )
}
function color(stops, g) {
  let arr = stops.split(' ')
  arr.forEach((v, i) => g.addColorStop(i / (arr.length - 1), '#' + v))
  return g
}
function grad(r, stops, x = 0) {
  return color(stops, c.createLinearGradient(-x, -r, x, r))
}
function fill(f) {
  c.fillStyle = f
  c.fill()
}
function stroke(f, w = 1) {
  c.strokeStyle = f
  c.lineWidth = w
  c.stroke()
}
function disc(r, f, x = 0, y = 0, w) {
  c.beginPath()
  c.arc(x, y, r, 0, T)
  if (w) stroke(f, w)
  else fill(f)
}
function path(...p) {
  c.beginPath()
  for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1])
}
function line(x, y, u, v, f = ink, w = 1) {
  path(x, y, u, v)
  stroke(f, w)
}
function text(s, x, y, size, f = ink) {
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = size + 'px Arial'
  c.fillStyle = f
  c.fillText(s, x, y)
}
function shadow(blur = 0, y = 0) {
  c.shadowColor = '#241a0f60'
  c.shadowBlur = 2 * blur
  c.shadowOffsetY = y * 2
}
function rect(x, y, w, h, r, f) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  fill(f)
}
function arrow(x, y, a, k = 1, f = ink) {
  at(
    x,
    y,
    a,
    () => {
      path(6, 0, -6, -4, -3, 0, -6, 4)
      fill(f)
    },
    k,
  )
}
const brass = '714321 fce8ac b28547 fff2b4 876033 51361d b38b4f'
function shell(r) {
  shadow(6, 5)
  disc(r, '#55452d', 0, 2)
  shadow()
  disc(r, grad(r, brass, r * 0.35))
  disc(r - 1, grad(r, 'fbeab4 654526 e0c07d 754c24', -r))
  disc(r - 4, grad(r, brass, -r / 2))
  disc(r - 6, '#312b24')
  disc(
    r - 7,
    color('fffef1 f9f5e7 eee7d4 d4c9ae', c.createRadialGradient(-5, -6, 2, 0, 0, r)),
  )
}
function glass(r) {
  c.beginPath()
  c.arc(0, 0, r, 3.36, 5.85)
  c.quadraticCurveTo(0, -r * 0.5, -r, 0)
  fill(grad(r, 'ffffff68 ffffff05 ffffff00'))
}
const compass = surface(150, 150, () => {
  shell(60)
  for (let i = 0; i < 120; i++)
    at(0, 0, (i * T) / 120, () =>
      line(0, -59, 0, -56, i % 2 ? '#fff4bb64' : '#3e260d66', 0.8),
    )
  for (let i = 0; i < 72; i++)
    at(0, 0, (i * T) / 72, () => {
      line(
        0,
        -51,
        0,
        i % 6 ? (i % 3 ? -48 : -46) : -43,
        i % 18 ? ink : red,
        i % 6 ? 0.65 : 1.7,
      )
      if (!(i % 6)) text(i * 5, 0, -38, 7)
    })
  disc(31, '#8e7853', 0, 0, 0.6)
  for (let i = 0; i < 8; i++)
    at(0, 0, (i * T) / 8, () => {
      let v = i % 2 ? -20 : -31
      path(0, v, -5, 0, 0, 0)
      fill('#a59371')
      path(0, v, 5, 0, 0, 0)
      fill('#ddd2b6')
    })
  disc(15, '#8e7853', 0, 0, 0.5)
})
function dial(x, y, a, k = 1) {
  at(
    x,
    y,
    0,
    () => {
      stamp(compass)
      at(0, 0, a, () => {
        shadow(3, 2)
        path(-46, 0, 0, -7, 46, 0, 0, 7)
        fill('#443324')
        shadow()
        for (let j of [0, 1])
          at(0, 0, PI * j, () => {
            path(0, -6.5, 45, 0, 0, 0)
            fill(j ? '#597384' : '#f1462a')
            path(0, 6.5, 45, 0, 0, 0)
            fill(j ? '#162433' : '#a21b15')
          })
      })
      disc(6, '#48311b')
      disc(5, grad(5, brass, 4))
      disc(2, ink)
      line(-1, 1, 1, -1, '#e8cb98')
      glass(52)
    },
    k,
  )
}
function paint(r, north) {
  return grad(
    r,
    north
      ? 'ffb099 e7593d e0442d dd3d29 cd301e b62818 851307'
      : 'a6cef0 458ad3 3479c0 296bb7 2364ae 1d519b 10376b',
  )
}
const bar = surface(330, 130, () => {
  shadow(8, 6)
  rect(-143, -33, 286, 76, 5, '#332920')
  shadow()
  rect(-144, -37, 288, 80, 5, '#3b3632')
  for (let j = 0; j < 2; j++) {
    let x = j ? 0 : -143,
      r = j ? [0, 4, 4, 0] : [4, 0, 0, 4]
    rect(x, -35, 143, 77, r, j ? '#102d54' : '#7d2117')
    rect(x, -36, 143, 72, r, paint(36, !j))
  }
  for (let i = 0; i < 8500; i++)
    rect(
      rand() * 282 - 141,
      rand() * 69 - 34,
      rand() * 1.7,
      0.65,
      0,
      rand() < 0.5 ? '#fff2cc19' : '#1b1c2011',
    )
  line(-140, -35, 140, -35, '#fff7d790', 1.5)
  line(-141, 36, 141, 36, '#fee7d049')
  for (let j of [-1, 1]) text(j < 0 ? 'N' : 'S', j * 84, 2, 'bold 37', paper)
})
function copper(i) {
  shadow(4, 3)
  disc(23, '#4f2c20')
  shadow()
  disc(22, grad(22, '803e22 fbb578 ffdcb4 cb6a3c 8a462a', 11))
  disc(18, '#633b2b', 0, 0, 1)
  disc(17, grad(17, 'cc6937 ffce92 df8647', -7))
  if (i > 0) disc(6, ink)
  if (i < 0) for (let a of [-8, 8]) line(-8, a, 8, -a, ink, 4)
}

// Outside field of two opposite strips at the ends of the bar. Integrate
// over their height at a fixed distance above the magnet.
function field(x, y, z = 12) {
  let h = y + 33,
    l = y - 33,
    X = 0,
    Y = 0
  for (let s of [-1, 1]) {
    let a = x + s * 141,
      d = a * a + z * z,
      b = 1 / sqrt(d + h * h),
      e = 1 / sqrt(d + l * l)
    X += (s * a * (h * b - l * e)) / d
    Y += s * (e - b)
  }
  return [X, Y]
}
const base = hypot(...field(0, 286))
const lines = surface(980, 980, () => {
  // Trace the upper half from the perpendicular bisector towards a pole.
  let tint = color(
    '964432 bc563d 656963 346595 27547e',
    c.createLinearGradient(-370, 0, 370, 0),
  )
  for (let height of [
    54, 73, 96, 124, 159, 202, 258, 332, 438, 610, 960, 1900, -69, -141, -213,
  ]) {
    let x = height < 0 ? 490 : 0,
      y = abs(height),
      p = []
    for (let i = 0; i < 1600; i++) {
      if (x > 490 || y < 0) break
      let [a, b] = field(x, y),
        r = hypot(a, b)
      if (y < 490) p.push([x, y, atan2(b, a)])
      if (y < 36 && x < 144) break
      x += (2 * a) / r
      y += (2 * b) / r
    }
    if (!p.length) continue
    for (let u of [1, -1])
      for (let v of [1, -1]) {
        c.beginPath()
        for (let [x, y] of p) c.lineTo(u * x, v * y)
        stroke(tint, 1.35)
        let visible = p.filter(([x, y]) => x < 390 && y < 236)
        if (visible.length) {
          let [x, y, a] = visible[Math.floor(visible.length * (height < 250 ? 0.53 : 0.56))]
          arrow(u * x, v * y, u * v * a, 0.94, u > 0 ? '#30547a' : '#904638')
        }
      }
  }
  line(-490, 0, 490, 0, tint, 1.35)
  for (let s of [-1, 1]) arrow(260 * s, 0, PI, 1, s === 1 ? blue : '#91412e')
})
const start = begin('map'),
  map = el('map')
let X = 252,
  Y = -104,
  x = X,
  y = Y,
  theta = 0,
  goal = 0,
  needle = atan2(...field(x, y).reverse()),
  omega = 0,
  active = false,
  grabX = 0,
  grabY = 0,
  show = true,
  iron = false,
  lineAlpha = 1,
  ironAlpha = 0,
  hint = true,
  grains,
  turn = 0,
  lift = 1
// Cache the magnetic pattern while only the compass is moving.
const scene = surface(800, 490, () => {})
let cache
function filings() {
  if (!grains) {
    grains = []
    for (let i = 0; i < 1350; i++) {
      let x = rand() * 850 - 425,
        y = rand() * 520 - 260
      for (let j = 0; j < 6; j++) {
        let [a, b] = field(x, y),
          t = atan2(b, a),
          k = rand() * 2 + 3
        grains.push([x + rand() * 3 - 1.5, y + rand() * 3 - 1.5, k * 0.53, rand() - 0.5])
        x += cos(t) * (k + 1) + rand() * 2 - 1
        y += sin(t) * (k + 1) + rand() * 2 - 1
      }
    }
  }
  const cs = cos(theta),
    sn = sin(theta)
  for (let j = 0; j < 3; j++) {
    c.beginPath()
    for (let i = j; i < grains.length; i += 3) {
      let [x, y, k, d] = grains[i],
        [a, b] = field(x * cs + y * sn, y * cs - x * sn)
      let t = theta + atan2(b, a) + d * 0.31,
        u = k * cos(t),
        v = k * sin(t)
      c.moveTo(x - u, y - v)
      c.lineTo(x + u, y + v)
    }
    stroke(['#2d3031', '#585956', '#807c73'][j], 1.1 + j * 0.22)
  }
}
const wake = animate((dt, smooth) => {
  x = smooth(x, X, active ? 55 : 24)
  y = smooth(y, Y, active ? 55 : 24)
  lift = smooth(lift, active ? 1.055 : 1, 21)
  turn = smooth(turn, goal, 14)
  theta = smooth(theta, turn, 14)
  if (theta === goal) {
    turn = theta = goal = goal % T
  }
  ironAlpha = smooth(ironAlpha, +iron, 13)
  lineAlpha = smooth(lineAlpha, +show, 13)
  let cs = cos(theta),
    sn = sin(theta),
    [a, b] = field(x * cs + y * sn, y * cs - x * sn)
  let target = atan2(b, a) + theta,
    strength = hypot(a, b) / base
  // Damped pivot. A stronger field gives more torque and a quicker swing.
  let rate = clamp(11 * sqrt(strength), 10, 37)
  let diff = () => atan2(sin(target - needle), cos(target - needle))
  for (let t = dt; t > 0; t -= 0.004) {
    let h = min(0.004, t)
    let d = diff()
    omega += (rate * rate * (abs(d) > PI - 0.01 ? 0.01 : sin(d)) - 1.31 * rate * omega) * h
    needle += omega * h
  }
  if (reduce.matches || (abs(diff()) < 0.001 && abs(omega) < 0.015)) {
    needle = target
    omega = 0
  }
  start()
  let key = [theta, ironAlpha, lineAlpha].join()
  if (cache !== key) {
    cache = key
    let main = c
    c = scene.getContext('2d')
    c.clearRect(-400, -245, 800, 490)
    if (lineAlpha) {
      c.globalAlpha = lineAlpha
      stamp(lines, 0, 0, theta)
    }
    if (ironAlpha) {
      c.globalAlpha = ironAlpha
      filings()
    }
    c.globalAlpha = 1
    at(0, 0, 0, () => {
      c.scale(1, 0.62)
      c.globalCompositeOperation = 'destination-in'
      disc(
        560,
        color('fff fff fff fff fff ffffff00', c.createRadialGradient(0, 0, 0, 0, 0, 398)),
      )
    })
    stamp(bar, 0, 0, theta)
    c = main
  }
  stamp(scene)
  dial(x, y, needle, lift)
  if (hint) {
    c.font = 'italic 20px Georgia'
    c.textAlign = 'center'
    c.strokeStyle = paper
    c.lineWidth = 6
    c.strokeText('drag me', 247, -192)
    c.fillStyle = ink
    c.fillText('drag me', 247, -192)
    c.beginPath()
    c.moveTo(287, -198)
    c.quadraticCurveTo(316, -200, 304, -165)
    stroke(ink, 1.4)
    arrow(304, -165, 1.95, 0.7)
  }
  put('strength', 'Relative field · ' + strength.toFixed(2) + '×')
  return needle !== target
})
function move(u, v) {
  X = clamp(u, -336, 336)
  Y = clamp(v, -179, 179)
  hint = false
  wake()
}
function point(e, down) {
  let box = map.getBoundingClientRect(),
    u = ((e.clientX - box.left) * 800) / box.width - 400,
    v = ((e.clientY - box.top) * 490) / box.height - 245
  if (down) {
    active = true
    map.setPointerCapture(e.pointerId)
    let hit = hypot(u - x, v - y) < 61
    grabX = hit ? u - x : 0
    grabY = hit ? v - y : 0
  }
  move(u - grabX, v - grabY)
}
map.onpointerdown = (e) => {
  if (e.isPrimary) point(e, true)
}
map.onpointermove = (e) => {
  if (map.hasPointerCapture(e.pointerId)) point(e)
}
map.onlostpointercapture = () => {
  active = false
  wake()
}
map.onkeydown = (e) => {
  const d = {
    ArrowUp: [0, -10],
    ArrowDown: [0, 10],
    ArrowLeft: [-10, 0],
    ArrowRight: [10, 0],
  }[e.key]
  if (d) {
    e.preventDefault()
    move(X + d[0], Y + d[1])
  }
}
function controls() {
  put('show', show ? 'Hide lines' : 'Show lines')
  el('iron').setAttribute('aria-pressed', iron)
  wake()
}
el('iron').onclick = () => {
  iron = !iron
  show = !iron
  controls()
}
el('show').onclick = () => {
  show = !show
  controls()
}
el('flip').onclick = () => {
  goal += PI
  hint = false
  wake()
}
el('reset').onclick = () => {
  goal = 0
  X = 252
  Y = -104
  hint = show = true
  iron = false
  controls()
}

const startWire = begin('wire'),
  startForce = begin('force'),
  startCoil = begin('coil')
const current = slider('current'),
  radius = slider('radius', ' cm')
let dir = 1,
  spin = -PI / 2,
  from = spin,
  elapsed = 1,
  distance = radius(),
  amps = current()
const wire = animate((dt, ease) => {
  startWire()
  distance = ease(distance, radius())
  let i = (amps = ease(amps, current()))
  const f = (elapsed = reduce.matches ? 1 : min(1, elapsed + dt / 0.46)),
    end = (-dir * PI) / 2
  spin = f === 1 ? end : end + (from - end) * exp(-6 * f) * (cos(7 * f) + 0.86 * sin(7 * f))
  put(
    'reading',
    i
      ? 'Field · ' +
          ((20 * i) / distance).toFixed(2) +
          ' μT · ' +
          (dir === 1 ? 'Counterclockwise' : 'Clockwise')
      : 'No current · no field from the wire',
  )
  if (i) {
    c.globalAlpha = 0.4 + 0.06 * i
    for (let j = 2; j <= 10; j++) {
      let R = j * 19
      disc(R, '#6d818a', 0, 0, 0.75 + i * 0.1)
      for (let angle of [0.8, PI + 0.8])
        arrow(R * cos(angle), R * sin(angle), angle - (dir * PI) / 2)
    }
    c.globalAlpha = 1
    disc(distance * 19, red, 0, 0, 2)
    dial(distance * 19, 0, spin, min(0.48, (distance * 19 - 23) / 60))
  }
  copper(i * dir)
  return f < 1
})
el('radius').oninput = el('current').oninput = wire
el('reverse').onclick = () => {
  dir = -dir
  from = spin
  elapsed = 0
  wire()
}

// Activity 12.7, viewed along the rod. The support is above the top pole.
const forceInput = slider('forceSlider')
let forceAmps = forceInput(),
  up = 1,
  swing = 0,
  swingSpeed = 0
const updateForce = animate((dt, ease) => {
  startForce()
  const i = (forceAmps = ease(forceAmps, forceInput()))
  // F = BIL. Use a 20 g load on a 16 cm suspension with damping.
  const push = -up * 0.4 * i * 0.05
  const equilibrium = atan2(push, 0.02 * 9.81)
  for (let t = dt; t > 0; t -= 0.005) {
    const h = min(t, 0.005)
    swingSpeed +=
      h * (((push / 0.02) * cos(swing) - 9.81 * sin(swing)) / 0.16 - 5.4 * swingSpeed)
    swing += h * swingSpeed
  }
  if (reduce.matches || (abs(swing - equilibrium) < 0.001 && abs(swingSpeed) < 0.008)) {
    swing = equilibrium
    swingSpeed = 0
  }
  put(
    'forceRead',
    i === 0
      ? 'No current · no force'
      : (i > 0 ? 'Towards you · ' : 'Away from you · ') +
          (abs(push) * 1000).toFixed(1) +
          ' mN ' +
          (push > 0 ? 'right' : 'left'),
  )
  for (let x = -210; x <= 210; x += 42) {
    line(x, -65, x, 111, '#839292')
    arrow(x, -36, (-up * PI) / 2)
    arrow(x, 83, (-up * PI) / 2)
  }
  for (let s of [-1, 1])
    at(0, s * 111 + 23, 0, () => {
      shadow(4, 3)
      rect(-231, -25, 462, 51, 4, ink)
      shadow()
      rect(-230, -24, 460, 46, 4, paint(24, s === up))
      for (let x of [-163, 163]) text(s === up ? 'N' : 'S', x, 0, 'bold 23', paper)
    })
  const x = 185 * sin(swing),
    y = 185 * cos(swing) - 152
  line(0, -152, x, y, ink, 3)
  line(-55, -161, 55, -161, '#4d5450', 6)
  at(0, -152, 0, () => {
    disc(12, ink)
    disc(10, grad(10, brass, 3))
    disc(4, ink)
  })
  if (i) {
    const end = x + Math.sign(push) * (24 + 17 * abs(i))
    c.globalAlpha = min(1, abs(i) * 2)
    line(x, y, end, y, blue, 4)
    arrow(end, y, push > 0 ? 0 : PI, 2.3, blue)
    c.globalAlpha = 1
  }
  at(x, y, 0, () => {
    shadow(4, 3)
    disc(23, ink)
    shadow()
    disc(22, grad(22, '5b6870 e8eeef bbc5ce 647078', 10))
    if (i > 0) disc(6, ink)
    if (i < 0) for (let a of [-8, 8]) line(-8, a, 8, -a, ink, 4)
  })
  return swing !== equilibrium
})
el('forceSlider').oninput = updateForce
el('invert').onclick = () => {
  el('forceSlider').value = -forceInput()
  updateForce()
}
el('swap').onclick = () => {
  up = -up
  updateForce()
}
const gauge = surface(258, 258, () => {
  shell(110)
  for (let i = -16; i <= 16; i++)
    at(0, 0, (i * PI) / 36, () => {
      line(0, -79, 0, i % 4 ? -73 : -67, i < 0 ? red : ink, i % 4 ? 1 : 2)
      if (i % 4 === 0) text(i / 2, 0, -90, 13)
    })
  text('mV', 0, 49, 22)
  glass(102)
})
const turns = slider('turns', ''),
  rate = slider('rate', ' mT/s')
let B = 4,
  rising = 1,
  running = false,
  voltage = 0
const refresh = animate((dt, ease) => {
  const n = turns(),
    q = rate()
  if (running) {
    B += dt * q * rising
    if (B >= 10 || B <= 0) {
      B = clamp(B, 0, 10)
      rising *= -1
    }
  }
  const E = running ? -n * 0.01 * rising * q : 0
  voltage = ease(voltage, E, 16)
  put(
    'state',
    (running ? (rising > 0 ? 'Rising' : 'Falling') : 'Steady') +
      ' field · ' +
      B.toFixed(2) +
      ' mT · ' +
      E.toFixed(2) +
      ' mV',
  )
  startCoil()
  for (let i of [-1, 1]) {
    c.beginPath()
    c.moveTo(-71, 75 * i)
    c.bezierCurveTo(-16, 75 * i, 8, 35 * i, 76, 35 * i)
    stroke(i > 0 ? ink : red, 6)
  }
  at(-146, 0, 0, () => {
    for (let a = -3; a <= 3; a++)
      for (let b = -3; b <= 3; b++)
        if (hypot(a, b) <= 3.2) disc(B * 0.78, blue, 22 * a, 22 * b)
    for (let j = 0; j < 20; j++) {
      c.globalAlpha = clamp(n / 10 - j, 0, 1)
      if (!c.globalAlpha) break
      let r = 114 - j * 1.35
      disc(r, '#69311e', 0, 0, 3.6)
      disc(r, grad(r, '7e3012 ffe0a5 ae471a f2a15c 6d2512', 72), 0, 0, 2.4)
    }
  })
  at(143, 0, 0, () => {
    stamp(gauge)
    at(0, 0, (voltage * PI) / 18, () => {
      path(-4, 12, 0, -75, 4, 12)
      fill(red)
    })
    disc(10, ink)
    disc(7, grad(7, brass, 6))
  })
  return running
})
el('run').onclick = () => {
  running = !running
  put('run', running ? 'Pause sweep' : 'Start sweep')
  refresh()
}
el('turns').oninput = el('rate').oninput = refresh
document.querySelectorAll('#answers button').forEach(
  (btn, i, buttons) =>
    (btn.onclick = () => {
      buttons.forEach((b) => b.setAttribute('aria-pressed', b === btn))
      put(
        'feedback',
        [
          'That’s like pausing the sweep. The flux stays the same.',
          'Yes! The flux falls to zero as the coil turns edge-on. The needle swings back to zero when you stop turning.',
          'The field is the same everywhere in the coil’s path. Sliding sideways leaves the flux unchanged.',
        ][i],
      )
    }),
)

// Gold arrows follow conventional current. Only run them in view.
function movingDiagram(id, draw) {
  const beginFrame = begin(id)
  let visible = false,
    phase = 0.5,
    paused = reduce.matches
  const redraw = animate((dt, ease) => {
    beginFrame()
    let speed = draw(phase, dt, ease)
    if (!visible || paused || !speed) return false
    phase = (phase + dt * speed + 1) % 1
    return true
  })
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) redraw()
  }).observe(el(id))
  const pause = id + 'Pause'
  function caption() {
    put(pause, paused ? 'Play arrows' : 'Pause arrows')
  }
  caption()
  button(pause, redraw, () => {
    paused = !paused
    caption()
  })
  return redraw
}
function currentArrow(x, y, a) {
  arrow(x, y, a, 1.65, '#6b310e')
  arrow(x, y, a, 1.28, '#ffde59')
}
function copperStroke(width) {
  stroke('#682e15', width + 2)
  stroke('#bf5e28', width)
  stroke('#ffc17e', width * 0.36)
}
function button(id, update, fn) {
  el(id).onclick = () => {
    fn()
    update()
  }
}

// Activity 12.6. The loop stands upright in the x-z plane.
// Positive y points towards the viewer. Sum the in-plane components
// of dL cross r / |r|^3 for small pieces of wire, then project onto the card.
// Physical radius in cm. The drawing is a fixed-size diagram, not a ruler.
const radiusCM = 10
function centreField(turns, amps) {
  // B = mu0*N*I/(2R). Change cm to metres and tesla to microtesla.
  const metres = radiusCM / 100
  const tesla = (4 * PI * 1e-7 * turns * amps) / (2 * metres)
  return (tesla * 1e6).toFixed(1)
}
put('radiusNote', radiusCM + ' cm')
put('exampleField', centreField(1, 2) + ' μT')
const loopR = 112,
  tilt = 0.52
const segments = Array.from({ length: 48 }, (_, i) => loopR * cos(((i + 0.5) * T) / 48))
function loopAngle(x, y) {
  let bx = 0,
    by = 0
  for (const u of segments) {
    const r2 = loopR ** 2 + x * x + y * y - 2 * x * u
    const weight = 1 / (r2 * sqrt(r2))
    bx += u * y * weight
    by += (loopR ** 2 - x * u) * weight
  }
  return atan2(tilt * by, bx)
}
// The shape stays the same when the current or turn count changes.
const loopLines = []
for (const seedX of [0, 26, 48, 60, 70, 79, 89, 99]) {
  let x = seedX,
    y = 0,
    points = []
  for (let i = 0; i < 440 && x <= 290 && y >= 0 && y < 240; i++) {
    const angle = loopAngle(x, y)
    points.push([x, y * tilt, angle])
    let mid = loopAngle(x + cos(angle), y + sin(angle) / tilt)
    x += 2 * cos(mid)
    y += (2 * sin(mid)) / tilt
  }
  if (y < 0) points.push([x, 0, -PI / 2])
  loopLines.push(points)
}
const dust = Array.from({ length: 1650 }, () => {
  const x = rand() * 568 - 284,
    y = rand() * 234 - 117
  const start = rand() * PI
  let delta = loopAngle(x, y / tilt) - start
  return [x, y, start, atan2(sin(2 * delta), cos(2 * delta)) / 2, 1 + rand() * 2]
})
function card(sign, strength, powder, align) {
  shadow(6, 5)
  rect(-299, -131, 598, 267, 6, '#baa780')
  shadow()
  rect(-299, -132, 598, 264, 6, grad(132, 'f2e7cf fff8e8 f5e9d0'))
  text('back', 0, -151, 17, '#655749')
  text('front', 0, 156, 17, '#655749')
  if (powder) {
    for (let group = 0; group < 2; group++) {
      c.beginPath()
      for (let j = group; j < dust.length; j += 2) {
        let [x, y, start, delta, r] = dust[j],
          angle = start + align * delta
        let dx = cos(angle) * r,
          dy = sin(angle) * r
        c.moveTo(x - dx, y - dy)
        c.lineTo(x + dx, y + dy)
      }
      stroke(group ? '#41413d' : '#857965', 1.4)
    }
  } else if (strength) {
    c.globalAlpha = 0.55 + 0.45 * strength
    for (let points of loopLines) {
      for (let h of points[0][0] ? [1, -1] : [1])
        for (let v of [1, -1]) {
          c.beginPath()
          for (let [x, y] of points) c.lineTo(x * h, y * v)
          stroke(blue, 1.45 + strength)
          let [x, y, a] = points[Math.floor(points.length * 0.55)]
          arrow(x * h, y * v, atan2(sign * sin(a), sign * h * v * cos(a)), 1.1, blue)
        }
    }
    c.globalAlpha = 1
  }
}
const loopCurrent = slider('loopI'),
  loopTurns = slider('loopN', '')
let loopSign = 1,
  powder = false,
  aligned = 0,
  bundle = 1
const loopDraw = movingDiagram('loop', (phase, dt, ease) => {
  const n = loopTurns(),
    i = loopCurrent(),
    r = loopR
  aligned = ease(aligned, powder && i ? 1 : 0, 5)
  bundle = ease(bundle, n, 13)
  card(loopSign, sqrt((n * i) / 24), powder, aligned)
  // The lower half of the wire is hidden by the card.
  c.setLineDash([6, 6])
  c.beginPath()
  c.ellipse(0, 0, r, 96, 0, 0, PI)
  stroke('#98512777', 2)
  c.setLineDash([])
  for (const x of [-r, r]) {
    c.beginPath()
    c.ellipse(x, 0, 10, 8 + 3.8 * (bundle - 1), 0, 0, T)
    fill('#503722')
  }
  for (let j = 0; j < Math.ceil(bundle); j++) {
    const y = (j - (bundle - 1) / 2) * 7.6
    c.globalAlpha = min(1, bundle - j)
    c.beginPath()
    c.ellipse(0, y, r, 96, 0, PI, T)
    copperStroke(5.5)
  }
  c.globalAlpha = 1
  if (i) {
    for (let j = 0; j < 3; j++) {
      const a = ((j + phase) * PI) / 3
      currentArrow(
        r * cos(a),
        -96 * sin(a) + (bundle - 1) * 3.8,
        atan2(-96 * cos(a) * loopSign, -r * sin(a) * loopSign),
      )
    }
  }
  put(
    'loopRead',
    i
      ? 'Centre · ' +
          centreField(n, i) +
          ' μT · towards the ' +
          (loopSign > 0 ? 'front' : 'back') +
          ' edge'
      : '0 μT · current off',
  )
  return i * loopSign * 0.42
})
el('loopN').oninput = el('loopI').oninput = loopDraw
button('loopReverse', loopDraw, () => (loopSign *= -1))
button('sprinkle', loopDraw, () => {
  powder = !powder
  put('sprinkle', powder ? 'Field lines' : 'Tap filings')
})

// A local notebook. A measurement is added only on an explicit click.
el('record').onclick = () => {
  const row = document.createElement('li')
  const n = loopTurns(),
    i = loopCurrent()
  row.textContent =
    n +
    (n === 1 ? ' turn' : ' turns') +
    ' · ' +
    i +
    ' A · ' +
    centreField(n, i) +
    ' μT' +
    (i ? (loopSign > 0 ? ' front' : ' back') : '')
  el('trials').append(row)
}
el('save').onclick = () => {
  const rows = Array.from(el('trials').children, (row) => row.textContent)
  const notes = [
    'Circular coil, radius ' + radiusCM + ' cm',
    'Question',
    el('question').value,
    'Prediction',
    el('prediction').value,
    'Simulation readings',
    ...rows,
    'Observation',
    el('finding').value,
  ]
  const a = document.createElement('a')
  a.href = URL.createObjectURL(
    new Blob([notes.join('\n')], { type: 'text/plain;charset=utf-8' }),
  )
  a.download = 'coil-notes.txt'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

// A helix seen from slightly to the right. Draw each far half-turn
// behind the core and each near half-turn in front of it.
function helix(n, front, phase, direction) {
  const pitch = 264 / n
  const point = (t) => [-132 + pitch * (t / T + 0.5) - 16 * sin(t), -55 * cos(t)]
  c.beginPath()
  for (let j = 0; j < Math.round(n); j++) {
    let t = (j + (front ? 0 : -0.5)) * T
    c.moveTo(...point(t))
    for (let k = 1; k <= 20; k++) c.lineTo(...point(t + (PI * k) / 20))
  }
  if (front) copperStroke(7)
  else {
    stroke('#663119', 10)
    stroke('#a75425', 6)
  }
  if (front && direction) {
    for (let j = 0; j < Math.round(n); j += 3) {
      let t = j * T + phase * PI
      let angle = atan2(55 * sin(t) * direction, (pitch / T - 16 * cos(t)) * direction)
      currentArrow(...point(t), angle)
    }
  }
}
function coreRod(offset) {
  at(offset, 0, 0, () => {
    rect(-197, -23, 394, 46, 6, grad(23, '4e5c63 c1cbd0 f7fcff 91a0a9 52626a 273844'))
    c.beginPath()
    c.ellipse(194, 0, 6, 23, 0, 0, T)
    fill(grad(22, 'bfcad0 49555d'))
    stroke('#303c47')
  })
}
function fluxLines(dir, alpha) {
  c.globalAlpha = alpha
  for (let v of [-1, 1])
    for (let i = 0; i < 3; i++) {
      let y = (13 + 14 * i) * v,
        h = (157 - 32 * i) * v,
        w = 393 - 79 * i
      c.beginPath()
      c.moveTo(-115, y)
      c.lineTo(115, y)
      c.bezierCurveTo(w, y, w, h, 0, h)
      c.bezierCurveTo(-w, h, -w, y, -115, y)
      stroke(blue, 1.6)
      arrow(0, h, dir === 1 ? PI : 0, 1.2, blue)
      for (let x of [-150, 150]) if (i === 0) arrow(x, y, dir === 1 ? 0 : PI, 1.2, blue)
    }
  for (let s of [-1, 1]) {
    text(s === dir ? 'N' : 'S', s * 220, -51, 'bold 25', s === dir ? red : blue)
  }
  c.globalAlpha = 1
}
function clip(x, y, a) {
  at(x, y, a, () => {
    c.beginPath()
    c.moveTo(4, -9)
    c.lineTo(4, 15)
    c.arc(-1, 15, 5, 0, PI)
    c.lineTo(-6, -17)
    c.arc(0.5, -17, 6.5, PI, T)
    c.lineTo(7, 15)
    c.arc(-1, 15, 8, 0, PI)
    c.lineTo(-9, -7)
    stroke('#465157', 3.3)
    stroke('#d4e0e3', 1.4)
  })
}
let on = true,
  core = false,
  solSign = 1,
  insert = 0,
  wind = 12,
  powerLevel = 1
const windCount = slider('windings', '')
const clips = [
  { x: 160, y: 140, a: -1.25 },
  { x: 221, y: 140, a: 1.4 },
]
const solDraw = movingDiagram('solenoid', (phase, dt, ease) => {
  const n = windCount()
  wind = ease(wind, n, 11)
  insert = ease(insert, +core, 6)
  powerLevel = ease(powerLevel, +on, 14)
  const dir = on ? solSign : 0
  let lift = on && core && insert > 0.94
  at(0, -8, 0, () => {
    line(90, 151, 301, 151, '#c1b89f', 2)
    for (let j = 0; j < clips.length; j++) {
      const p = clips[j]
      p.x = ease(p.x, lift ? 169 + 20 * j : 160 + j * 61, 10)
      p.y = ease(p.y, lift ? 45 : 140, 9)
      p.a = ease(p.a, lift ? (j - 0.5) * 0.26 : j ? 1.4 : -1.25, 8)
      clip(p.x, p.y, p.a)
    }
    for (let s of [-1, 1]) {
      c.beginPath()
      c.moveTo(s * 132, 55)
      c.bezierCurveTo(s * 132, 106, s * 82, 84, s * 82, 171)
      stroke('#633820', 8)
      stroke('#cb7b40', 4)
    }
    helix(wind, false, phase, dir)
    if (insert) coreRod((insert - 1) * -535)
    if (powerLevel)
      fluxLines(solSign, powerLevel * (0.62 + (0.24 * wind) / 22 + 0.14 * insert))
    helix(wind, true, phase, dir)
    if (dir) {
      line(-148, 0, 148, 0, '#fffff8bd', 5)
      line(-148, 0, 148, 0, blue, 2)
      for (let x of [-80, 0, 80]) arrow(x, 0, dir > 0 ? 0 : PI, 1.2, blue)
    }
  })
  put(
    'solRead',
    on
      ? (solSign > 0 ? 'North on the right' : 'North on the left') +
          ' · ' +
          (lift ? 'clips lifted' : core ? 'inserting iron' : 'air core')
      : 'Current off · clips released',
  )
  return dir * 0.7
})
el('windings').oninput = solDraw
button('core', solDraw, () => {
  core = !core
  put('core', core ? 'Remove iron' : 'Insert iron')
})
button('power', solDraw, () => {
  on = !on
  put('power', on ? 'Switch off' : 'Switch on')
})
button('polarity', solDraw, () => (solSign *= -1))
