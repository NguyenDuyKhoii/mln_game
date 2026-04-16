// --- CONFIG & CONSTANTS ---
const CONFIG = {
  FPS: 60,
  CITIZEN_COUNT_MAX: 15, // Giảm xuống còn 15 người để quan sát rõ hơn
  COLORS: {
    grass: '#1a472a',
    soil: '#4d3a24',
    city: '#1a1c2c',
    rich: '#ffd166',
    poor: '#ef476f',
    mid: '#e8eaf6'
  },
  ASSETS: {
    poor: 'assets/poor.png',
    mid: 'assets/mid.png',
    rich: 'assets/rich.png',
    buildings: 'assets/buildings.png'
  }
};

const STATE = {
  year: -5000,
  phase: 0,
  population: 12, // Giảm từ 30 xuống 12
  resources: 500,
  inequality: 0,
  conflict: 0,
  stability: 100,
  rich: 0, middle: 12, poor: 0,
  stateUnlocked: false,
  turnsPlayed: 0,
  gameOver: false,
  questionCount: 0
};

// --- DATA: PHASES & ACTIONS ---
const PHASES = [
  { 
    id: 0, 
    name: "Xã hội Nguyên Thủy", 
    badge: "Kỷ 1", 
    icon: "🌿", 
    yr: -5000, 
    desc: "Bình đẳng tuyệt đối.", 
    quote: "Con người sinh ra tự do...", 
    goal: 600, 
    goalType: 'res', 
    goalHint: "Tích lũy 600 Tài nguyên (Sản phẩm thặng dư).",
    classNames: { rich: "Người dư dả", mid: "Thành viên", poor: "Người thiếu thốn" },
    envType: 'nature',
    transitionReason: "Khi lực lượng sản xuất phát triển mạnh mẽ (nhờ cải tiến công cụ), con người bắt đầu tạo ra nhiều sản phẩm hơn mức cần thiết để tồn tại. Sự xuất hiện của 'Sản phẩm thặng dư' chính là tiền đề then chốt để hình thành chế độ tư hữu."
  },
  { 
    id: 1, 
    name: "Tư hữu xuất hiện", 
    badge: "Kỷ 2", 
    icon: "🌾", 
    yr: -3000, 
    desc: "Sản phẩm thặng dư dẫn đến tư hữu.", 
    quote: "Tư hữu là nguồn gốc bất bình đẳng.", 
    goal: 20, 
    goalType: 'ineq', 
    goalHint: "Đạt 20% Bất bình đẳng (Tư hữu hình thành).",
    classNames: { rich: "Chủ gia súc", mid: "Người tự do", poor: "Người giúp việc" },
    envType: 'huts',
    transitionReason: "Khi tư hữu xuất hiện, sự phân hóa giàu nghèo bắt đầu diễn ra. Những người có sức khỏe hoặc quyền lực tích trữ tài sản cho riêng mình, phá vỡ sự công bằng tuyệt đối của thời nguyên thủy, tạo tiền đề cho sự đối kháng giai cấp."
  },
  { 
    id: 2, 
    name: "Phân hóa Giai cấp", 
    badge: "Kỷ 3", 
    icon: "⚖️", 
    yr: -1000, 
    desc: "Giai cấp thống trị và bị trị hình thành.", 
    quote: "Lịch sử là đấu tranh giai cấp.", 
    goal: 40, 
    goalType: 'conf', 
    goalHint: "Đạt 40% Mâu thuẫn (Giai cấp xung đột).",
    classNames: { rich: "Chủ nô", mid: "Bình dân", poor: "Nô lệ" },
    envType: 'ancient',
    transitionReason: "Mâu thuẫn giai cấp nảy sinh từ lợi ích kinh tế đối kháng. Giai cấp thống trị nắm giữ tư liệu sản xuất và bóc lột giai cấp bị trị. Khi mâu thuẫn này trở nên gay gắt và không thể điều hòa, một công cụ quyền lực mới (Nhà nước) bắt buộc phải ra đời."
  },
  { 
    id: 3, 
    name: "Mâu thuẫn Đỉnh điểm", 
    badge: "Kỷ 4", 
    icon: "🔥", 
    yr: 0, 
    desc: "Xung đột không thể điều hòa.", 
    quote: "Nhà nước xuất hiện để kìm hãm đối kháng.", 
    goal: 70, 
    goalType: 'conf', 
    goalHint: "Đạt 70% Mâu thuẫn (Đỉnh điểm đối kháng).",
    classNames: { rich: "Lãnh chúa", mid: "Thị dân", poor: "Nông nô" },
    envType: 'feudal',
    transitionReason: "Theo Engels, Nhà nước là bằng chứng cho thấy xã hội đã rơi vào một mâu thuẫn giai cấp không thể tự giải quyết. Nhà nước ra đời để kìm hãm xung đột, giữ cho xã hội không bị tiêu diệt bởi cuộc đấu tranh giai cấp đang bùng nổ."
  },
  { 
    id: 4, 
    name: "Nhà nước Quản lý", 
    badge: "Kỷ 5", 
    icon: "🏛️", 
    yr: 500, 
    desc: "Bộ máy chính quyền ổn định xã hội.", 
    quote: "Nhà nước là công cụ của giai cấp thống trị.", 
    goal: 100, 
    goalType: 'stab', 
    goalHint: "Đạt 100% Ổn định để chiến thắng.",
    classNames: { rich: "Tư sản", mid: "Trung lưu", poor: "Vô sản" },
    envType: 'modern',
    transitionReason: "Nhà nước không phải là một quyền lực từ bên ngoài áp đặt vào xã hội. Theo Lenin, Nhà nước là sản phẩm và biểu hiện của những mâu thuẫn giai cấp không thể điều hòa được. Nó ra đời khi mâu thuẫn giai cấp đã lên đến đỉnh điểm, nhằm kìm hãm sự xung đột và duy trì một 'trật tự' có lợi cho giai cấp thống trị, ngăn cản xã hội tự hủy diệt trong cuộc đấu tranh giai cấp."
  }
];

const ACTIONS = {
  basic: [
    { id: 'share', icon: '🤝', name: 'Chia sẻ', cost: 30, eff: { ineq: -5, conf: -3, res: -30 }, txt: "Bình đẳng tăng cao." },
    { id: 'hoard', icon: '💰', name: 'Tích trữ', cost: 0, eff: { ineq: +10, conf: +5, res: +100 }, txt: "Gộp của cải vào tay số ít." },
    { id: 'farm', icon: '🌾', name: 'Canh tác', cost: 20, eff: { res: +150, pop: +10, ineq: +5 }, txt: "Nông nghiệp phát triển." }
  ],
  conflict: [
    { id: 'revolt', icon: '✊', name: 'Nổi dậy', cost: 0, eff: { conf: +15, stab: -20, ineq: -5 }, txt: "Bạo quân bị lật đổ." },
    { id: 'oppress', icon: '⛓️', name: 'Cưỡng chế', cost: 50, eff: { conf: -10, stab: -10, ineq: +5 }, txt: "Dùng vũ lực trấn áp." }
  ],
  state: [
    { id: 'tax', icon: '📊', name: 'Thu thuế', cost: 0, eff: { ineq: -8, res: +100, stab: +5 }, txt: "Điều tiết thu nhập xã hội." },
    { id: 'law', icon: '📜', name: 'Luật pháp', cost: 80, eff: { conf: -15, stab: +20 }, txt: "Trật tự được thiết lập." },
    { id: 'welfare', icon: '🏥', name: 'Phúc lợi', cost: 100, eff: { ineq: -15, conf: -10, stab: +15 }, txt: "Hỗ trợ người nghèo." }
  ]
};

// ASSET LOADING & PROCESSING
const IMAGES = {};
function loadAssets(callback) {
  let loaded = 0;
  const keys = Object.keys(CONFIG.ASSETS);
  const toLoad = keys.length;
  
  keys.forEach(key => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = CONFIG.ASSETS[key];
    img.onload = () => {
      // Xử lý loại bỏ nền Magenta (#FF00FF)
      IMAGES[key] = makeTransparent(img, [255, 0, 255]);
      loaded++;
      if (loaded === toLoad) callback();
    };
    img.onerror = () => {
      console.error(`Failed to load ${key}`);
      loaded++;
      if (loaded === toLoad) callback();
    };
  });
}

/**
 * Hàm xóa màu nền (Chroma Key) để tạo độ trong suốt
 */
function makeTransparent(img, targetRGB) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  canvas.width = img.width;
  canvas.height = img.height;
  ctx.drawImage(img, 0, 0);
  
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;
  const [tr, tg, tb] = targetRGB;
  const tolerance = 60; // Độ lệch màu cho phép
  
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i+2];
    
    // Nếu màu gần giống màu Magenta thì cho độ trong suốt = 0
    if (Math.abs(r - tr) < tolerance && 
        Math.abs(g - tg) < tolerance && 
        Math.abs(b - tb) < tolerance) {
      data[i + 3] = 0;
    }
  }
  
  ctx.putImageData(imageData, 0, 0);
  return canvas; // Trả về canvas đã được xử lý như một Image
}

// --- 2D ENGINE CLASSES ---

class Particle {
  constructor(x, y, text, color) {
    this.x = x; this.y = y; this.text = text; this.color = color;
    this.life = 1.0; this.vy = -1 - Math.random();
  }
  update() { this.y += this.vy; this.life -= 0.02; }
  draw(ctx) {
    ctx.globalAlpha = this.life;
    ctx.fillStyle = this.color;
    ctx.font = "bold 18px Inter";
    ctx.fillText(this.text, this.x, this.y);
    ctx.globalAlpha = 1.0;
  }
}

class SmokeParticle {
  constructor(x, y) {
    this.x = x; this.y = y;
    this.vx = (Math.random() - 0.5) * 0.5;
    this.vy = -0.5 - Math.random();
    this.size = 5 + Math.random() * 10;
    this.life = 1.0;
  }
  update() {
    this.x += this.vx; this.y += this.vy;
    this.life -= 0.01;
    this.size += 0.2;
  }
  draw(ctx) {
    ctx.globalAlpha = this.life * 0.3;
    ctx.fillStyle = "#888";
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1.0;
  }
}

// --- AUDIO SYSTEM ---
const AUDIO = {
  ctx: null,
  init() { 
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch(e) { console.warn("Audio not supported"); }
  },
  play(freq, type = 'sine', duration = 0.1) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  },
  click() { this.play(440, 'sine', 0.05); },
  transition() { this.play(220, 'triangle', 0.5); this.play(330, 'triangle', 0.5); },
  error() { this.play(110, 'sawtooth', 0.2); }
};

class Citizen {
  constructor(canvas) {
    this.canvas = canvas;
    this.size = 80; // Tăng kích thước nhân vật lên 80px
    this.reset();
  }
  reset() {
    this.x = Math.random() * (this.canvas.width - this.size);
    this.y = Math.random() * (this.canvas.height - this.size);
    this.tx = this.x; this.ty = this.y;
    this.speed = 0.3 + Math.random() * 0.5;
    this.mood = '';
    this.moodTimer = 0;
    this.class = 'mid'; // rich, mid, poor
  }
  update() {
    // Wandering AI
    if (Math.abs(this.x - this.tx) < 10 && Math.abs(this.y - this.ty) < 10) {
      if (Math.random() < 0.005) {
        this.tx = Math.random() * (this.canvas.width - this.size);
        this.ty = Math.random() * (this.canvas.height - this.size);
      }
    }
    let dx = this.tx - this.x;
    let dy = this.ty - this.y;
    let dist = Math.sqrt(dx*dx + dy*dy);
    if (dist > 1) {
      this.x += (dx/dist) * this.speed;
      this.y += (dy/dist) * this.speed;
    }
    if (this.moodTimer > 0) this.moodTimer--; else this.mood = '';
  }
  draw(ctx) {
    // Vẽ bóng đổ nhỏ
    ctx.fillStyle = "rgba(0,0,0,0.2)";
    ctx.beginPath();
    ctx.ellipse(this.x + this.size/2, this.y + this.size, 10, 5, 0, 0, Math.PI*2);
    ctx.fill();
    
    // Sử dụng lại nhân vật cũ theo class
    const img = IMAGES[this.class] || IMAGES.mid;
    if (img) {
      ctx.drawImage(img, this.x, this.y, this.size, this.size);
    } else {
      // Fallback sang emoji
      ctx.font = `${this.size/2}px Arial`;
      ctx.textAlign = "center";
      ctx.fillText(this.class === 'rich' ? '👑' : (this.class === 'poor' ? '🏚️' : '👨‍🌾'), this.x + this.size/2, this.y + this.size/2);
    }

    // Nhãn tên Giai cấp nhỏ dưới chân
    const cNames = PHASES[STATE.phase].classNames;
    ctx.fillStyle = this.class === 'rich' ? '#ffd166' : (this.class === 'poor' ? '#ef476f' : '#8a94ad');
    ctx.font = "bold 10px Inter";
    ctx.textAlign = "center";
    
    let label = "";
    if (this.class === 'rich') label = cNames.rich;
    else if (this.class === 'poor') label = cNames.poor;
    else label = cNames.mid;
    
    ctx.fillText(label.toUpperCase(), this.x + this.size/2, this.y + this.size + 15);
    
    if (this.mood) {
      ctx.font = "24px Arial"; // Tăng kích thước emoji
      ctx.fillText(this.mood, this.x + this.size/2, this.y - 10);
    }
  }
  setMood(m, duration = 120) { this.mood = m; this.moodTimer = duration; }
}

class EnvObject {
  constructor(x, y, type, emoji) {
    this.x = x; this.y = y; this.type = type; this.emoji = emoji;
    this.scale = 0.5 + Math.random() * 0.5;
  }
  draw(ctx) {
    ctx.font = `${40 * this.scale}px Arial`;
    ctx.textAlign = "center";
    ctx.fillText(this.emoji, this.x, this.y);
    
    // Đổ bóng dưới chân
    ctx.fillStyle = "rgba(0,0,0,0.1)";
    ctx.beginPath();
    ctx.ellipse(this.x, this.y + 5, 20 * this.scale, 10 * this.scale, 0, 0, Math.PI*2);
    ctx.fill();
  }
}

class GameWorld {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.citizens = [];
    this.particles = [];
    this.envObjects = [];
    this.resize();
    window.addEventListener('resize', () => this.resize());
    
    // Khởi tạo số lượng dân cư thấp hơn
    const count = Math.min(STATE.population, CONFIG.CITIZEN_COUNT_MAX);
    for (let i = 0; i < count; i++) this.citizens.push(new Citizen(this.canvas));
    
    this.generateEnvironment();
  }

  resize() {
    const parent = this.canvas.parentElement;
    this.canvas.width = parent.clientWidth;
    this.canvas.height = parent.clientHeight;
    this.generateEnvironment(); // Re-gen on resize
  }

  generateEnvironment() {
    this.envObjects = [];
    const type = PHASES[STATE.phase].envType;
    
    // 1. Vật thể thiên nhiên ngẫu nhiên
    let pool = ['🌳', '🌿', '⛰️'];
    if (type === 'huts') pool = ['🛖', '🌲', '🔥'];
    if (type === 'ancient') pool = ['🏛️', '🏺', '📜'];
    if (type === 'feudal') pool = ['🏰', '🛡️', '🌾'];
    if (type === 'modern') pool = ['🏭', '🏢', '🏗️'];

    for (let i = 0; i < 15; i++) {
      const x = Math.random() * this.canvas.width;
      const y = Math.random() * this.canvas.height;
      const emoji = pool[Math.floor(Math.random() * pool.length)];
      this.envObjects.push(new EnvObject(x, y, type, emoji));
    }

    // 2. Vật thể đặc thù theo giai cấp (Dựa trên vị trí nhân vật hiện có)
    this.citizens.forEach(c => {
      let classEmoji = null;
      if (STATE.phase >= 1) {
        if (c.class === 'rich') {
          classEmoji = (STATE.phase >= 3) ? '🏰' : '🏠';
          if (STATE.phase === 4) classEmoji = '🏙️';
        } else if (c.class === 'poor') {
          classEmoji = (STATE.phase >= 3) ? '🏭' : '🛖';
          if (STATE.phase === 4) classEmoji = '🛠️';
        }
      }
      
      if (classEmoji) {
        this.envObjects.push(new EnvObject(c.x + 20, c.y + 20, 'class-dist', classEmoji));
      }

      // Thêm yếu tố môi trường phụ (Gia súc, Quân đội)
      if (Math.random() < 0.15) {
        let extraEmoji = null;
        if (STATE.phase === 1) extraEmoji = Math.random() < 0.5 ? '🐄' : '🐖';
        if (STATE.phase >= 2 && STATE.phase < 4) extraEmoji = Math.random() < 0.5 ? '🌳' : '🌾';
        if (STATE.phase === 4) extraEmoji = Math.random() < 0.5 ? '💂' : '🏢';
        
        if (extraEmoji) {
          this.envObjects.push(new EnvObject(c.x - 20, c.y - 20, 'extra-decor', extraEmoji));
        }
      }
    });
  }
  update() {
    this.citizens.forEach(c => c.update());
    this.particles.forEach((p, i) => {
      p.update();
      if (p.life <= 0) this.particles.splice(i, 1);
    });

    // Tạo khói từ nhà máy ở kỷ Tư bản
    if (STATE.phase === 4) {
      this.envObjects.forEach(obj => {
        if (obj.emoji === '🏭' && Math.random() < 0.05) {
          this.particles.push(new SmokeParticle(obj.x, obj.y - 20));
        }
      });
    }
    
    // Sync citizens with class counts
    this.updateCitizenSprites();
  }
  updateCitizenSprites() {
    const total = this.citizens.length;
    this.citizens.forEach((c, i) => {
      const ratio = i / total;
      const poorLimit = STATE.poor / STATE.population;
      const midLimit = (STATE.poor + STATE.middle) / STATE.population;
      
      if (ratio < poorLimit) c.class = 'poor';
      else if (ratio < midLimit) c.class = 'mid';
      else c.class = 'rich';
    });
  }
  draw() {
    const ctx = this.ctx;
    this.drawBackground(ctx);
    
    // Sắp xếp các vật thể môi trường và nhân vật theo trục Y để tạo chiều sâu
    const allObjects = [...this.citizens, ...this.envObjects];
    allObjects.sort((a, b) => a.y - b.y);
    
    allObjects.forEach(obj => obj.draw(ctx));
    this.particles.forEach(p => p.draw(ctx));
  }
  drawBackground(ctx) {
    let color = CONFIG.COLORS.grass;
    if (STATE.phase === 1) color = '#34613c'; 
    if (STATE.phase >= 2) color = '#4a4131'; 
    if (STATE.phase === 4) color = '#1a1c2c'; 
    
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Hiệu ứng "Bầu trời u ám" khi Mâu thuẫn cao
    if (STATE.conflict > 40) {
      const alpha = (STATE.conflict - 40) / 100;
      ctx.fillStyle = `rgba(255, 0, 0, ${alpha * 0.2})`; // Sắc đỏ xung đột
      ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
    
    // Vẽ họa tiết mặt đất
    ctx.strokeStyle = "rgba(255,255,255,0.03)";
    for(let i=0; i<this.canvas.width; i+=60) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, this.canvas.height); ctx.stroke();
    }
    for(let i=0; i<this.canvas.height; i+=60) {
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(this.canvas.width, i); ctx.stroke();
    }
  }
  spawnParticle(text, color) {
    this.particles.push(new Particle(this.canvas.width/2, this.canvas.height/2, text, color));
  }
}

// --- GAME LOGIC ---

let world;
function init() {
  AUDIO.init(); // Khởi tạo âm thanh
  loadAssets(() => {
    world = new GameWorld();
    requestAnimationFrame(loop);
    renderActions();
    updateUI();
    addLog('🌍 Thế giới 2D đã sẵn sàng.', 'good');
    startTutorial(); // Bắt đầu hướng dẫn
  });
}

// --- TUTORIAL SYSTEM ---
const TutState = {
  active: false,
  step: 0,
  steps: [
    { 
      target: null, 
      title: "Chào mừng, Linh hồn Lịch sử!", 
      text: "Bạn đang dẫn dắt xã hội qua các thời kỳ lịch sử theo học thuyết Mác-Lênin."
    },
    { 
      target: '#obj-tracker', 
      title: "Mục tiêu Kỷ nguyên", 
      text: "Đây là mục tiêu cần đạt để tiến hóa. Hiện tại: Tích lũy tài nguyên dư thừa."
    },
    { 
      target: '.action-card:nth-child(3)', 
      title: "Cải tiến Sản xuất", 
      text: "Nút 'Canh tác' giúp tạo ra lương thực và sản phẩm thặng dư. Lực lượng sản xuất phát triển là nền tảng của mọi thay đổi xã hội."
    },
    { 
      target: '.action-card:nth-child(2)', 
      title: "Tích trữ & Tư hữu", 
      text: "Nút 'Tích trữ' cho thấy khi có dư thừa, sự tư hữu bắt đầu nảy sinh, dẫn đến bất bình đẳng và mâu thuẫn giai cấp."
    },
    { 
      target: '.sidebar-left', 
      title: "Chỉ số Xã hội", 
      text: "Theo dõi Bất bình đẳng và Mâu thuẫn tại đây. Khi mâu thuẫn đạt đỉnh, Nhà nước sẽ ra đời để điều hòa trật tự."
    }
  ]
};

function startTutorial() {
  TutState.active = true;
  TutState.step = 0;
  showTutorialStep();
}

function showTutorialStep() {
  const step = TutState.steps[TutState.step];
  const overlay = document.getElementById('tutorial-overlay');
  const nextBtn = document.getElementById('btn-tut-next');
  const tutBox = document.querySelector('.tutorial-box');

  overlay.classList.remove('hidden');
  document.getElementById('tut-title').textContent = step.title;
  document.getElementById('tut-text').textContent = step.text;
  
  document.querySelectorAll('.tut-highlight').forEach(el => el.classList.remove('tut-highlight'));
  
  if (step.target) {
    const el = document.querySelector(step.target);
    if (el) {
      el.classList.add('tut-highlight');
      const rect = el.getBoundingClientRect();
      
      // Tính toán vị trí hộp thoại gần target
      let boxTop, boxLeft;
      const margin = 40;

      if (rect.top > window.innerHeight / 2) {
        // Nếu target ở nửa dưới, hiện box phía trên
        boxTop = rect.top - tutBox.offsetHeight - margin - 50;
        boxLeft = window.innerWidth / 2 - tutBox.offsetWidth / 2;
      } else {
        // Nếu target ở nửa trên, hiện box phía dưới
        boxTop = rect.bottom + margin + 50;
        boxLeft = window.innerWidth / 2 - tutBox.offsetWidth / 2;
      }

      // Đảm bảo box không văng khỏi màn hình
      boxTop = Math.max(20, Math.min(window.innerHeight - tutBox.offsetHeight - 20, boxTop));
      
      tutBox.style.top = `${boxTop}px`;
      tutBox.style.left = `${boxLeft}px`;
      tutBox.style.transform = 'none';
    }
  } else {
    // Nếu không có target, hiện chính giữa
    tutBox.style.top = '50%';
    tutBox.style.left = '50%';
    tutBox.style.transform = 'translate(-50%, -50%)';
  }
  
  nextBtn.style.display = 'inline-block';
}

function advanceTut() {
  TutState.step++;
  if (TutState.step >= TutState.steps.length) {
    document.getElementById('tutorial-overlay').classList.add('hidden');
    document.querySelectorAll('.tut-highlight').forEach(el => el.classList.remove('tut-highlight'));
    TutState.active = false;
  } else {
    showTutorialStep();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('btn-tut-next');
  if(btn) btn.onclick = advanceTut;
});

function loop() {
  if (STATE.gameOver) return;
  world.update();
  world.draw();
  requestAnimationFrame(loop);
}

function performAction(act) {
  // Loại bỏ logic chặn hành động trong tutorial để người chơi tự do khám phá khi đang xem hướng dẫn

  if (STATE.resources < act.cost) {
    AUDIO.error();
    showToast("Không đủ tài nguyên!"); return;
  }
  
  AUDIO.click();
  STATE.resources -= act.cost;
  applyEffect(act.eff);
  
  addLog(`${act.icon} ${act.name}`, 'info');
  updateNarrative(act.icon, act.txt);
  world.spawnParticle(`${act.icon} EXECUTED`, '#fff');
  
  // Visual feedback for citizens
  world.citizens.forEach(c => {
    if (act.id === 'share' && c.class === 'poor') c.setMood('❤️');
    if (act.id === 'hoard' && c.class === 'poor') c.setMood('💢');
  });

  STATE.year += 100;
  STATE.turnsPlayed++;
  
  checkPhase();
  updateUI();
  checkAdvisor();
}

function checkAdvisor() {
  if (STATE.conflict > 50 && !STATE.advisorTriggeredConflict) {
    showAdvisor("Mâu thuẫn đang tăng cao! Giai cấp bị trị bắt đầu phản kháng. Nếu không có bộ máy cưỡng chế, xã hội sẽ sụp đổ.");
    STATE.advisorTriggeredConflict = true;
  }
  if (STATE.inequality > 40 && !STATE.advisorTriggeredIneq) {
    showAdvisor("Sự tích cực tư hữu đang tạo ra khoảng cách lớn. Người giàu nắm giữ phương tiện sản xuất, người nghèo trắng tay.");
    STATE.advisorTriggeredIneq = true;
  }
}

function showAdvisor(text) {
  const box = document.getElementById('advisor-box');
  document.getElementById('advisor-text').textContent = text;
  box.classList.remove('hidden');
}

function closeAdvisor() {
  document.getElementById('advisor-box').classList.add('hidden');
}

function applyEffect(eff) {
  if (eff.ineq) STATE.inequality = Math.max(0, Math.min(100, STATE.inequality + eff.ineq));
  if (eff.conf) STATE.conflict = Math.max(0, Math.min(100, STATE.conflict + eff.conf));
  if (eff.res) STATE.resources += eff.res;
  if (eff.pop) STATE.population += eff.pop;
  
  STATE.stability = Math.max(0, 100 - (STATE.conflict * 0.8) - (STATE.inequality * 0.2));
  
  // Calculate counts
  STATE.poor = Math.floor(STATE.population * (STATE.inequality / 100) * 0.7);
  STATE.rich = Math.floor(STATE.population * (STATE.inequality / 100) * 0.1);
  STATE.middle = STATE.population - STATE.poor - STATE.rich;
}

function checkPhase() {
  const next = STATE.phase + 1;
  if (next < PHASES.length) {
    let canUnlock = false;
    if (next === 1 && STATE.resources > 600) canUnlock = true;
    if (next === 2 && STATE.inequality > 20) canUnlock = true;
    if (next === 3 && STATE.conflict > 40) canUnlock = true;
    if (next === 4 && STATE.conflict > 70) canUnlock = true;
    
      if (canUnlock) {
      STATE.phase = next;
      AUDIO.transition();
      showPhaseModal(PHASES[next]);
      if (next === 4) STATE.stateUnlocked = true;
      renderActions();
      if (world) world.generateEnvironment(); // Cập nhật môi trường mới
    }
  }
  
  if (STATE.stability < 10) endGame('bad');
  if (STATE.stateUnlocked && STATE.stability >= 100) endGame('good');
}

// --- UI HELPERS ---

function updateUI() {
  document.getElementById('hud-year').textContent = STATE.year < 0 ? `${Math.abs(STATE.year)} TCN` : `${STATE.year} SCN`;
  document.getElementById('hud-pop').textContent = STATE.population;
  document.getElementById('hud-res').textContent = STATE.resources;
  
  document.getElementById('rich-count').textContent = STATE.rich;
  document.getElementById('mid-count').textContent = STATE.middle;
  document.getElementById('poor-count').textContent = STATE.poor;
  
  document.getElementById('bar-ineq').style.width = `${STATE.inequality}%`;
  document.getElementById('bar-conf').style.width = `${STATE.conflict}%`;
  document.getElementById('bar-stab').style.width = `${STATE.stability}%`;
  
  document.getElementById('ineq-val').textContent = `${STATE.inequality}%`;
  document.getElementById('conf-val').textContent = `${STATE.conflict}%`;
  document.getElementById('stab-val').textContent = `${STATE.stability}%`;
  
  document.getElementById('phase-badge').textContent = PHASES[STATE.phase].badge;
  document.getElementById('phase-name').textContent = PHASES[STATE.phase].name;
  
  // Cập nhật tên giai cấp trong sidebar
  const cNames = PHASES[STATE.phase].classNames;
  document.querySelector('.rich .c-label').textContent = cNames.rich;
  document.querySelector('.mid .c-label').textContent = cNames.mid;
  document.querySelector('.poor .c-label').textContent = cNames.poor;

  updateObjective();
  
  // Cập nhật Góc Triết Học với lý luận sâu sắc
  const philText = document.getElementById('fact-text');
  if (philText) {
    philText.innerHTML = `<strong>${PHASES[STATE.phase].name}:</strong><br>${PHASES[STATE.phase].transitionReason}`;
  }
}

function updateObjective() {
  const current = PHASES[STATE.phase];
  const next = PHASES[STATE.phase + 1];
  
  if (!next) {
    document.getElementById('obj-text').textContent = "Hành trình kết thúc.";
    document.getElementById('obj-progress').style.width = '100%';
    return;
  }
  
  document.getElementById('obj-text').textContent = next.goalHint;
  
  let val = 0;
  let max = next.goal;
  
  if (next.goalType === 'res') val = STATE.resources;
  if (next.goalType === 'ineq') val = STATE.inequality;
  if (next.goalType === 'conf') val = STATE.conflict;
  if (next.goalType === 'stab') val = STATE.stability;
  
  const prog = Math.min(100, (val / max) * 100);
  document.getElementById('obj-progress').style.width = `${prog}%`;
}

function renderActions() {
  const grid = document.getElementById('actions-grid');
  const sPanel = document.getElementById('state-panel');
  grid.innerHTML = '';
  
  if (STATE.stateUnlocked) {
    // Khi nhà nước xuất hiện, ẩn các hành động nguyên thủy/tự phát
    grid.style.display = 'none';
    sPanel.classList.remove('hidden');
    
    const pGrid = document.getElementById('policy-grid');
    pGrid.innerHTML = '';
    ACTIONS.state.forEach(a => {
      const btn = document.createElement('button');
      btn.className = 'action-card';
      btn.innerHTML = `<span class="ac-icon">${a.icon}</span><span class="ac-name">${a.name}</span><span class="ac-cost">💰 ${a.cost}</span>`;
      btn.onclick = () => performAction(a);
      pGrid.appendChild(btn);
    });
  } else {
    // Trước khi có nhà nước, hiển thị hành động xã hội & xung đột
    grid.style.display = 'grid';
    sPanel.classList.add('hidden');
    
    let pool = [...ACTIONS.basic];
    if (STATE.phase >= 2) pool = [...pool, ...ACTIONS.conflict];
    
    pool.forEach(a => {
      const btn = document.createElement('button');
      btn.className = 'action-card';
      
      let effHTML = '<div class="ac-eff-preview">';
      if (a.eff.ineq) effHTML += `<span class="eff-tag ${a.eff.ineq > 0 ? 'eff-neg' : 'eff-pos'}">${a.eff.ineq > 0 ? '↑' : '↓'} Bất bình đẳng</span>`;
      if (a.eff.conf) effHTML += `<span class="eff-tag ${a.eff.conf > 0 ? 'eff-neg' : 'eff-pos'}">${a.eff.conf > 0 ? '↑' : '↓'} Mâu thuẫn</span>`;
      if (a.eff.res) effHTML += `<span class="eff-tag eff-pos">+${a.eff.res} 💰</span>`;
      effHTML += '</div>';

      btn.innerHTML = `
        <span class="ac-icon">${a.icon}</span>
        <span class="ac-name">${a.name}</span>
        <span class="ac-cost">💰 ${a.cost}</span>
        ${effHTML}
      `;
      btn.onclick = () => performAction(a);
      grid.appendChild(btn);
    });
  }
}

function updateNarrative(emoji, text) {
  document.getElementById('narr-icon').textContent = emoji;
  document.getElementById('narr-text').textContent = text;
}

function addLog(txt, type) {
  const log = document.getElementById('event-log');
  const div = document.createElement('div');
  div.className = `log-item ${type}`;
  div.textContent = `[${STATE.year}] ${txt}`;
  log.prepend(div);
}

const TUTORIAL_DATA = {
  0: ["Dùng 'Canh tác' để tạo lương thực.", "Mọi người đều bình đẳng."],
  1: ["Dư thừa sản phẩm dẫn đến 'Tích trữ'.", "Bắt đầu xuất hiện tư hữu."],
  2: ["Phân hóa giàu nghèo sâu sắc.", "Giai cấp thống trị bắt đầu hình thành."],
  3: ["Mâu thuẫn giai cấp không thể điều hòa.", "Chuẩn bị cho sự ra đời của Nhà nước."],
  4: ["Nhà nước độc quyền quản lý xã hội.", "Các hành động tự phát bị bãi bỏ."]
};

function showPhaseModal(p) {
  const banner = document.getElementById('phase-banner');
  const bIcon = document.getElementById('pb-icon');
  const bTitle = document.getElementById('pb-title');
  const bDesc = document.getElementById('pb-desc');
  const bMechanics = document.getElementById('pb-mechanics');
  const bReason = document.getElementById('phase-modal-reason');

  bIcon.textContent = p.icon;
  bTitle.textContent = p.name;
  bDesc.textContent = p.desc;
  if(bReason) bReason.textContent = p.transitionReason || "Lịch sử đang chuyển mình...";
  
  const tips = TUTORIAL_DATA[p.id] || [];
  bMechanics.innerHTML = `<strong>⚙️ Cơ chế:</strong> ${tips.join(' • ')}`;

  banner.classList.remove('hidden', 'hiding');
  
  // Tự động ẩn sau 3 giây
  setTimeout(() => {
    banner.classList.add('hiding');
    setTimeout(() => {
      banner.classList.add('hidden');
    }, 500);
  }, 3000);

  // Vẫn hiện modal lý thuyết nếu cần ở góc
  addLog(`Tiến sang kỉ nguyên: ${p.name}`, 'good');
}

function openModal(id) { document.getElementById(id).classList.remove('hidden'); }
function closeModal(id) { document.getElementById(id).classList.add('hidden'); }

function showToast(m) {
  const t = document.getElementById('toast');
  t.textContent = m; t.classList.remove('hidden');
  setTimeout(() => t.classList.add('hidden'), 2000);
}

function endGame(type) {
  STATE.gameOver = true;
  document.getElementById('screen-ending').classList.remove('hidden');
  
  const iconEl = document.getElementById('ending-icon');
  const titleEl = document.getElementById('ending-title');
  const descEl = document.getElementById('ending-desc');
  const lessonEl = document.getElementById('ending-lesson-text');
  
  // Fill stats
  document.getElementById('final-ineq').textContent = `${Math.round(STATE.inequality)}%`;
  document.getElementById('final-conf').textContent = `${Math.round(STATE.conflict)}%`;
  document.getElementById('final-stab').textContent = `${Math.round(STATE.stability)}%`;
  document.getElementById('final-turns').textContent = STATE.turnsPlayed;

  // Nuanced ending logic
  if (type === 'good') {
    if (STATE.inequality < 20) {
      iconEl.textContent = "⚖️";
      titleEl.textContent = "Nhà nước Xã hội Tiến bộ";
      descEl.textContent = "Bạn đã xây dựng được một xã hội mà Nhà nước thực sự phục vụ lợi ích của đa số nhân dân, thu hẹp khoảng cách giàu nghèo.";
      lessonEl.textContent = "Dưới lăng kính Mác-Lênin, đây là trạng thái mà mâu thuẫn giai cấp đã được xoa dịu đáng kể thông qua điều tiết công bằng. Nhà nước dần chuyển từ công cụ trấn áp sang cơ quan quản lý xã hội vì lợi ích chung, chuẩn bị cho một tương lai khi mâu thuẫn giai cấp hoàn toàn biến mất.";
    } else {
      iconEl.textContent = "🏛️";
      titleEl.textContent = "Cơ cấu Thống trị Ổn định";
      descEl.textContent = "Nhà nước đã thiết lập được trật tự, nhưng sự phân hóa giàu nghèo vẫn còn sâu sắc.";
      lessonEl.textContent = "Nhà nước ở đây đóng vai trò là cơ quan duy trì sự 'ổn định' trong áp bức. Nó kìm hãm mâu thuẫn đối kháng để xã hội không bùng nổ, nhưng bản chất vẫn là bảo vệ quyền lợi cho giai cấp nắm giữ tài sản. Sự bình ổn này mang tính tạm thời cho đến khi một mâu thuẫn mới lại nảy sinh.";
    }
  } else {
    if (STATE.turnsPlayed < 10) {
      iconEl.textContent = "🛖";
      titleEl.textContent = "Nguyên thủy Tan rã";
      descEl.textContent = "Xã hội đã sụp đổ ngay trước khi Nhà nước kịp hình thành.";
      lessonEl.textContent = "Mâu thuẫn nảy sinh từ tư hữu đã tiêu diệt sự liên kết cộng đồng quá sớm. Điều này chứng minh rằng nếu không có một công cụ quản lý (Nhà nước) xuất hiện kịp thời để cưỡng chế trật tự, xã hội sẽ rơi vào cảnh 'nồi da nấu thịt' và tự hủy diệt.";
    } else {
      iconEl.textContent = "🔥";
      titleEl.textContent = "Cách mạng Triệt để";
      descEl.textContent = "Mâu thuẫn không thể điều hòa đã dẫn đến sự sụp đổ của toàn bộ bộ máy cai trị.";
      lessonEl.textContent = "Đúng như Lenin nhận định: 'Nhà nước là sản phẩm của những mâu thuẫn giai cấp không thể điều hòa'. Khi xiềng xích quá nặng nề, giai cấp bị trị sẽ dùng bạo lực cách mạng để đập tan cỗ máy Nhà nước cũ. Đây không phải là sự kết thúc, mà là bước ngoặt khởi đầu cho một hình thái Nhà nước mới.";
    }
  }
}

function restartGame() { location.reload(); }

// Start
document.getElementById('btn-start').onclick = () => {
  document.getElementById('screen-intro').classList.add('hidden');
  document.getElementById('screen-game').classList.remove('hidden');
  init();
};

window.openModal = openModal;
window.closeModal = closeModal;
window.restartGame = restartGame;
window.closeAdvisor = closeAdvisor;
