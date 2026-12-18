// Lightweight synthesized sound effects (no external audio files needed).
let audioContext = null;
let soundEnabled = localStorage.getItem("zoomSound") !== "off";

function playSound(type) {
    if (!soundEnabled) return;
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        audioContext ||= new AudioCtx();
        if (audioContext.state === "suspended") audioContext.resume();

        const now = audioContext.currentTime;
        const tones = {
            click:   [{ f: 520, d: .045, v: .035, w: "sine" }],
            correct: [{ f: 660, d: .13, v: .07, w: "sine" }, { f: 880, d: .2, v: .065, w: "sine", t: .12 }, { f: 1100, d: .25, v: .05, w: "sine", t: .25 }],
            wrong:   [{ f: 190, d: .16, v: .055, w: "triangle" }, { f: 145, d: .2, v: .045, w: "triangle", t: .12 }],
            reveal:  [{ f: 330, d: .22, v: .035, w: "sine" }, { f: 495, d: .3, v: .04, w: "sine", t: .13 }],
            finish:  [{ f: 523, d: .16, v: .055, w: "sine" }, { f: 659, d: .16, v: .055, w: "sine", t: .14 }, { f: 784, d: .28, v: .06, w: "sine", t: .28 }]
        };
        (tones[type] || []).forEach(note => {
            const osc = audioContext.createOscillator();
            const gain = audioContext.createGain();
            const start = now + (note.t || 0);
            osc.type = note.w;
            osc.frequency.setValueAtTime(note.f, start);
            gain.gain.setValueAtTime(.0001, start);
            gain.gain.exponentialRampToValueAtTime(note.v, start + .015);
            gain.gain.exponentialRampToValueAtTime(.0001, start + note.d);
            osc.connect(gain); gain.connect(audioContext.destination);
            osc.start(start); osc.stop(start + note.d + .02);
        });
    } catch (error) {
        // Sound is optional; the game remains playable if audio is unavailable.
    }
}

function updateSoundButton() {
    const button = document.getElementById("sound-toggle");
    if (!button) return;
    button.textContent = soundEnabled
        ? (document.documentElement.lang === "fa" ? "صدا: روشن" : "SOUND: ON")
        : (document.documentElement.lang === "fa" ? "صدا: خاموش" : "SOUND: OFF");
    button.setAttribute("aria-pressed", String(soundEnabled));
}

document.addEventListener("DOMContentLoaded", () => {
    updateStats();
    updateSoundButton();
    document.getElementById("play-btn").addEventListener("click", () => { playSound("click"); startGame(); });
    document.getElementById("next-btn").addEventListener("click", () => { playSound("click"); nextRound(); });
    document.getElementById("back-btn").addEventListener("click", () => { playSound("click"); backToHome(); });
    document.getElementById("finish-btn").addEventListener("click", () => { playSound("click"); backToHome(); });
    document.getElementById("leaderboard-btn").addEventListener("click", () => { playSound("click"); openLeaderboard(); });
    document.getElementById("leaderboard-close").addEventListener("click", () => { playSound("click"); closeLeaderboard(); });
    document.getElementById("leaderboard-done").addEventListener("click", () => { playSound("click"); closeLeaderboard(); });
    document.getElementById("leaderboard-screen").addEventListener("click", (event) => { if(event.target.id === "leaderboard-screen") closeLeaderboard(); });
    document.getElementById("sound-toggle").addEventListener("click", () => {
        soundEnabled = !soundEnabled;
        localStorage.setItem("zoomSound", soundEnabled ? "on" : "off");
        updateSoundButton();
        if (soundEnabled) playSound("click");
    });
});