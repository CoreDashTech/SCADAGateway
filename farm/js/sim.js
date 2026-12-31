/* ตัวจำลองระบบน้ำคันนา — ตรรกะ Ctl พอร์ตจาก fw/bund_logic.h (ชุดทดสอบ 41 ข้อ รันกับฉบับ C++) */
const Sim = (function () {
  const NZ = 4;
  const F = { POND_LOW: 1, NO_FLOW: 2, POND_SENS: 4, TANK_SENS: 8, ZONE_SENS: 16 };
  const R = { TARGET: 1, MAXRUN: 2, TANK_EMPTY: 3, SENSOR: 4, MODE: 5, MANUAL_END: 6, FAULT: 7, TANK_FULL: 8, POND: 9, NOFLOW: 10 };

  class Ctl {
    constructor() {
      this.cfg = {
        dryPct: [35, 35, 35, 35], targetPct: [55, 55, 55, 55], zoneMaxRunS: 1500, zoneGapS: 60, maxRunsPerZonePerDay: 3,
        winStart: [300, 990], winEnd: [540, 1110], pondMinCm: 40, pondHystCm: 10, tankStartPct: 40, tankFullPct: 95,
        tankMinForZonePct: 10, minFlowLpm: 3, flowCheckDelayS: 25, pumpMaxRunS: 10800, pumpCooldownS: 300,
        manualDefaultS: 1800, rainLockoutS: 21600
      };
      this.mode = 'AUTO'; this.faults = 0; this.started = false; this.lastDay = 0;
      this.zoneActive = -1; this.zoneStartAt = 0; this.zoneEndAt = 0; this.runs = [0, 0, 0, 0];
      this.manualZoneIdx = -1; this.manualUntil = 0; this.rainUntil = 0;
      this.pumpOn = false; this.pumpOnAt = 0; this.pumpOffAt = 0; this.events = []; this.actor = 'AUTO';
    }
    push(t, code, a, b, actor) { this.events.push({ t, code, a, b, actor: actor || 'AUTO' }); }
    setMode(m, now, actor) { if (m === this.mode) return; this.mode = m; this.push(now, 'MODE', m, 0, actor || 'ผู้ใช้'); if (m === 'OFF') this.zoneActive = -1; }
    manualZone(z, durS, now) {
      this.mode = 'MANUAL'; this.manualZoneIdx = z; this.manualUntil = now + (durS || this.cfg.manualDefaultS);
      this.push(now, 'MANUAL', z, durS || this.cfg.manualDefaultS, 'ผู้ใช้');
    }
    clearFaults(now) { if (this.faults & F.NO_FLOW) { this.faults &= ~F.NO_FLOW; this.push(now, 'FAULT_CLR', F.NO_FLOW, 0, 'ผู้ใช้'); } }
    setFault(t, bit, on) {
      const has = this.faults & bit;
      if (on && !has) { this.faults |= bit; this.push(t, 'FAULT', bit, 0); }
      else if (!on && has) { this.faults &= ~bit; this.push(t, 'FAULT_CLR', bit, 0); }
    }
    zoneOk(i, z) { return i.moistValid[z] && i.moist[z] >= 0 && i.moist[z] <= 100; }
    stopPump(t, why) { if (!this.pumpOn) return; this.pumpOn = false; this.pumpOffAt = t; this.push(t, 'PUMP_OFF', 0, why); }
    stopZone(t, why) { if (this.zoneActive < 0) return; this.push(t, 'ZONE_STOP', this.zoneActive, why); this.zoneActive = -1; this.zoneEndAt = t; }
    inWindow(m) { const c = this.cfg; for (let k = 0; k < 2; k++) if (m >= c.winStart[k] && m < c.winEnd[k]) return true; return false; }

    step(now, i) {
      const c = this.cfg;
      if (!this.started) { this.started = true; this.lastDay = i.dayIndex; this.pumpOffAt = now - c.pumpCooldownS; this.zoneEndAt = now - c.zoneGapS; }
      if (i.dayIndex !== this.lastDay) { this.lastDay = i.dayIndex; this.runs = [0, 0, 0, 0]; }
      // faults
      this.setFault(now, F.POND_SENS, !i.pondValid);
      this.setFault(now, F.TANK_SENS, !i.tankValid);
      if (i.pondValid) {
        if (i.pondDepthCm < c.pondMinCm) this.setFault(now, F.POND_LOW, true);
        else if (i.pondDepthCm > c.pondMinCm + c.pondHystCm) this.setFault(now, F.POND_LOW, false);
      }
      let zbad = false; for (let z = 0; z < NZ; z++) if (!this.zoneOk(i, z)) zbad = true;
      this.setFault(now, F.ZONE_SENS, zbad);
      if (this.mode === 'MANUAL' && now >= this.manualUntil) { this.stopZone(now, R.MANUAL_END); this.mode = 'AUTO'; this.push(now, 'MODE', 'AUTO', 0, 'AUTO'); }
      if (i.rain) { if (this.rainUntil <= now) this.push(now, 'RAIN', 0, 0); this.rainUntil = now + c.rainLockoutS; }
      this.pumpControl(now, i); this.zoneControl(now, i);
      return { pump: this.pumpOn, valve: [0, 1, 2, 3].map(z => this.zoneActive === z) };
    }

    pumpControl(t, i) {
      const c = this.cfg, pondBlock = (this.faults & (F.POND_LOW | F.POND_SENS)) !== 0,
        tankBlock = (this.faults & F.TANK_SENS) !== 0, locked = (this.faults & F.NO_FLOW) !== 0;
      if (this.mode === 'OFF') { this.stopPump(t, R.MODE); return; }
      if (this.pumpOn) {
        if (pondBlock) return this.stopPump(t, R.POND);
        if (tankBlock || locked) return this.stopPump(t, R.FAULT);
        if (i.tankPct >= c.tankFullPct) return this.stopPump(t, R.TANK_FULL);
        if (t - this.pumpOnAt >= c.pumpMaxRunS) return this.stopPump(t, R.MAXRUN);
        if (i.solarOk && t - this.pumpOnAt >= c.flowCheckDelayS && i.flowLpm < c.minFlowLpm) {
          this.setFault(t, F.NO_FLOW, true); this.stopPump(t, R.NOFLOW);
        }
      } else {
        if (pondBlock || tankBlock || locked) return;
        if (t - this.pumpOffAt < c.pumpCooldownS) return;
        if (i.tankPct < c.tankStartPct) { this.pumpOn = true; this.pumpOnAt = t; this.push(t, 'PUMP_ON', 0, 0); }
      }
    }

    zoneControl(t, i) {
      const c = this.cfg;
      if (this.mode === 'OFF') { this.stopZone(t, R.MODE); return; }
      const tankBad = (this.faults & F.TANK_SENS) !== 0 || i.tankPct < c.tankMinForZonePct * 0.5;
      if (this.mode === 'MANUAL') {
        if (this.zoneActive !== this.manualZoneIdx) {
          this.stopZone(t, R.MODE);
          if (!tankBad && this.manualZoneIdx >= 0) { this.zoneActive = this.manualZoneIdx; this.zoneStartAt = t; this.push(t, 'ZONE_START', this.zoneActive, this.zoneOk(i, this.zoneActive) ? Math.round(i.moist[this.zoneActive]) : -1, 'ผู้ใช้'); }
        } else if (tankBad) this.stopZone(t, R.TANK_EMPTY);
        return;
      }
      if (this.zoneActive >= 0) {
        const z = this.zoneActive;
        if (!this.zoneOk(i, z)) return this.stopZone(t, R.SENSOR);
        if (tankBad) return this.stopZone(t, R.TANK_EMPTY);
        if (i.moist[z] >= c.targetPct[z]) return this.stopZone(t, R.TARGET);
        if (t - this.zoneStartAt >= c.zoneMaxRunS) return this.stopZone(t, R.MAXRUN);
        return;
      }
      if (!this.inWindow(i.minuteOfDay)) return;
      if (this.rainUntil > t) return;
      if (tankBad || i.tankPct < c.tankMinForZonePct) return;
      if (t - this.zoneEndAt < c.zoneGapS) return;
      let best = -1, bm = 1000;
      for (let z = 0; z < NZ; z++) {
        if (!this.zoneOk(i, z) || this.runs[z] >= c.maxRunsPerZonePerDay || i.moist[z] >= c.dryPct[z]) continue;
        if (i.moist[z] < bm) { bm = i.moist[z]; best = z; }
      }
      if (best >= 0) { this.zoneActive = best; this.zoneStartAt = t; this.runs[best]++; this.push(t, 'ZONE_START', best, Math.round(bm)); }
    }
  }

  const reasonTh = { 1: 'ถึงความชื้นเป้าหมาย', 2: 'ครบเวลาสูงสุดต่อรอบ', 3: 'น้ำในถังหมด', 4: 'เซนเซอร์โซนเสีย', 5: 'เปลี่ยนโหมด', 6: 'หมดเวลาสั่งมือ', 7: 'มีความผิดปกติ', 8: 'ถังเต็ม', 9: 'น้ำสระต่ำ', 10: 'ไม่มีน้ำไหล' };
  const faultTh = { 1: 'น้ำสระต่ำ', 2: 'ปั๊มไม่มีน้ำไหล (ล็อก)', 4: 'เซนเซอร์สระเสีย', 8: 'เซนเซอร์ถังเสีย', 16: 'เซนเซอร์ความชื้นเสีย' };
  const zoneName = ['โซน 1 (หัวคัน)', 'โซน 2', 'โซน 3', 'โซน 4 (ท้ายคัน)'];

  const ctl = new Ctl();
  const S = {
    minute: 450, dayIndex: 1, now: 0, paused: false, speed: 300,
    moist: [44, 36, 31, 41], valve: [false, false, false, false], pump: false,
    tankL: 760, tankPct: 38, pondCm: 140, flow: 0, sun: 0, solarOk: false, rain: false, rainLeft: 0, rainLevel: 0, wind: 0.15,
    dailyDrop: 6, mode: 'AUTO', faults: 0, zoneActive: -1,
    inj: { pondDry: false, sensor: false, noFlow: false, cloud: false },
    hist: [], log: [], cfg: ctl.cfg
  };
  const kZone = [1, 1.2, 0.8, 1.1];
  let acc = 0, histAcc = 0;
  const hh = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(Math.floor(m % 60)).padStart(2, '0');

  function sunAt(m) { const x = (m - 360) / 720; return x <= 0 || x >= 1 ? 0 : Math.sin(Math.PI * x); }

  function describe(e) {
    const tm = hh(S.minute);
    switch (e.code) {
      case 'ZONE_START': return [`เปิดวาล์ว ${zoneName[e.a]}${e.b >= 0 ? ` (ความชื้น ${e.b}%)` : ''}`, ''];
      case 'ZONE_STOP': return [`ปิดวาล์ว ${zoneName[e.a]} — ${reasonTh[e.b] || ''}`, ''];
      case 'PUMP_ON': return ['เริ่มสูบน้ำเข้าถัง', ''];
      case 'PUMP_OFF': return [`หยุดสูบ — ${reasonTh[e.b] || ''}`, ''];
      case 'FAULT': return [`⚠ ${faultTh[e.a] || 'ผิดปกติ'}`, 'w'];
      case 'FAULT_CLR': return [`หายผิดปกติ: ${faultTh[e.a] || ''}`, ''];
      case 'MODE': return [`เปลี่ยนโหมดเป็น ${e.a}`, e.actor === 'ผู้ใช้' ? 'u' : ''];
      case 'MANUAL': return [`สั่งมือ: รด ${zoneName[e.a]} นาน ${Math.round(e.b / 60)} นาที`, 'u'];
      case 'RAIN': return ['ตรวจพบฝน — งดรดอัตโนมัติ 6 ชม.', ''];
    }
    return [e.code, ''];
  }

  function pushLog(e) {
    const [txt, cls] = describe(e);
    S.log.unshift({ t: hh(S.minute), txt, cls, actor: e.actor });
    if (S.log.length > 80) S.log.pop();
    if (Sim.onLog) Sim.onLog();
  }

  function oneSecond() {
    S.now++;
    S.minute += 1 / 60;
    if (S.minute >= 1440) { S.minute -= 1440; S.dayIndex++; }
    const sun = sunAt(S.minute) * (S.inj.cloud ? 0.12 : 1);
    S.sun = sun; S.solarOk = sun > 0.25;

    // สระ
    const pondTarget = S.inj.pondDry ? 25 : 140;
    S.pondCm += (pondTarget - S.pondCm) * 0.01;

    // ฝน
    if (S.rainLeft > 0) { S.rainLeft--; S.rain = true; } else S.rain = false;

    // ปั๊มและถัง (ใช้ค่าสั่งจากรอบก่อนหน้า)
    const wantPump = ctl.pumpOn;
    let flow = 0;
    if (wantPump && S.solarOk && !S.inj.noFlow && S.pondCm > 20) flow = 50 * Math.min(1, sun * 1.25);
    S.flow = flow;
    S.tankL += flow / 60;
    const drawing = S.zoneActive >= 0 && S.tankL > 0;
    if (drawing) S.tankL -= 15 / 60;
    S.tankL = Math.max(0, Math.min(2000, S.tankL));
    S.tankPct = S.tankL / 20;

    // ดิน
    const evap = S.dailyDrop / 86400 * (0.3 + 1.4 * sun) / 0.745 * (1 + 0.8 * S.wind);
    for (let z = 0; z < NZ; z++) {
      let d = -evap * kZone[z];
      if (S.zoneActive === z && drawing) d += 0.04;
      if (S.rain) d += 0.006 + 0.045 * S.rainLevel;
      S.moist[z] = Math.max(0, Math.min(100, S.moist[z] + d));
    }

    // ตัวควบคุมอ่านเซนเซอร์
    const inp = {
      moist: S.moist.slice(), moistValid: [true, true, !S.inj.sensor, true],
      pondDepthCm: S.pondCm, pondValid: true, tankPct: S.tankPct, tankValid: true,
      flowLpm: flow, solarOk: S.solarOk, rain: S.rain,
      minuteOfDay: Math.floor(S.minute), dayIndex: S.dayIndex
    };
    if (S.inj.sensor) inp.moist[2] = -1;
    const out = ctl.step(S.now, inp);
    S.valve = out.valve; S.pump = out.pump; S.zoneActive = ctl.zoneActive;
    S.mode = ctl.mode; S.faults = ctl.faults;
    while (ctl.events.length) pushLog(ctl.events.shift());
  }

  function frame(dtReal) {
    if (!S.paused) {
      acc += Math.min(dtReal, 0.1) * S.speed;
      let n = 0;
      while (acc >= 1 && n < 400) { acc -= 1; oneSecond(); n++; histAcc++; if (histAcc >= 300) { histAcc = 0; S.hist.push({ m: S.moist.slice(), tank: S.tankPct }); if (S.hist.length > 288) S.hist.shift(); } }
    }
  }

  // เติมประวัติเริ่มต้น เพื่อให้กราฟไม่ว่าง
  for (let k = 0; k < 6; k++) S.hist.push({ m: S.moist.slice(), tank: S.tankPct });

  return {
    S, ctl, hh, frame, F, zoneName, faultTh,
    setMinute(m) { S.minute = m; },
    setMode(m) { ctl.setMode(m, S.now, 'ผู้ใช้'); S.mode = ctl.mode; while (ctl.events.length) pushLog(ctl.events.shift()); },
    manualZone(z, sec) { ctl.manualZone(z, sec, S.now); while (ctl.events.length) pushLog(ctl.events.shift()); },
    rainNow() { Sim.setRain(0.55, 1200); },
    setRain(level, dur) { S.rainLevel = Math.max(0, Math.min(1, level)); S.rainLeft = S.rainLevel > 0 ? (dur || 1e9) : 0; if (!S.rainLeft) S.rain = false; },
    setWind(v) { S.wind = Math.max(0, Math.min(1, v)); },
    clearFaults() { ctl.clearFaults(S.now); while (ctl.events.length) pushLog(ctl.events.shift()); },
    setInj(k, v) { S.inj[k] = v; },
    onLog: null
  };
})();
