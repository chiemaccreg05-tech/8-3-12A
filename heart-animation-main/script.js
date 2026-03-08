window.requestAnimationFrame =
    window.__requestAnimationFrame ||
        window.requestAnimationFrame ||
        window.webkitRequestAnimationFrame ||
        window.mozRequestAnimationFrame ||
        window.oRequestAnimationFrame ||
        window.msRequestAnimationFrame ||
        (function () {
            return function (callback, element) {
                var lastTime = element.__lastTime;
                if (lastTime === undefined) {
                    lastTime = 0;
                }
                var currTime = Date.now();
                var timeToCall = Math.max(1, 33 - (currTime - lastTime));
                window.setTimeout(callback, timeToCall);
                element.__lastTime = currTime + timeToCall;
            };
        })();
window.isDevice = (/android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(((navigator.userAgent || navigator.vendor || window.opera)).toLowerCase()));
var loaded = false;
var init = function () {
    if (loaded) return;
    loaded = true;
    var mobile = window.isDevice;
    var koef = mobile ? 0.5 : 1;
    var canvas = document.getElementById('heart');
    var ctx = canvas.getContext('2d');
    var width = canvas.width = koef * innerWidth;
    var height = canvas.height = koef * innerHeight;
    var rand = Math.random;
    // paint initial dark background
    ctx.fillStyle = "rgba(0,0,0,1)";
    ctx.fillRect(0, 0, width, height);

    var heartPosition = function (rad) {
        //return [Math.sin(rad), Math.cos(rad)];
        return [Math.pow(Math.sin(rad), 3), -(15 * Math.cos(rad) - 5 * Math.cos(2 * rad) - 2 * Math.cos(3 * rad) - Math.cos(4 * rad))];
    };
    var scaleAndTranslate = function (pos, sx, sy, dx, dy) {
        return [dx + pos[0] * sx, dy + pos[1] * sy];
    };

    window.addEventListener('resize', function () {
        width = canvas.width = koef * innerWidth;
        height = canvas.height = koef * innerHeight;
        ctx.fillStyle = "rgba(0,0,0,1)";
        ctx.fillRect(0, 0, width, height);
    });

    var traceCount = mobile ? 20 : 50;
    var pointsOrigin = [];
    var i;
    var dr = mobile ? 0.3 : 0.1;
    for (i = 0; i < Math.PI * 2; i += dr) pointsOrigin.push(scaleAndTranslate(heartPosition(i), 210, 13, 0, 0));
    for (i = 0; i < Math.PI * 2; i += dr) pointsOrigin.push(scaleAndTranslate(heartPosition(i), 150, 9, 0, 0));
    for (i = 0; i < Math.PI * 2; i += dr) pointsOrigin.push(scaleAndTranslate(heartPosition(i), 90, 5, 0, 0));
    var heartPointsCount = pointsOrigin.length;

    var targetPoints = [];
    var pulse = function (kx, ky) {
        for (i = 0; i < pointsOrigin.length; i++) {
            targetPoints[i] = [];
            targetPoints[i][0] = kx * pointsOrigin[i][0] + width / 2;
            targetPoints[i][1] = ky * pointsOrigin[i][1] + height / 2;
        }
    };

    var e = [];
    for (i = 0; i < heartPointsCount; i++) {
        var x = rand() * width;
        var y = rand() * height;
        e[i] = {
            vx: 0,
            vy: 0,
            R: 2,
            speed: rand() + 5,
            q: ~~(rand() * heartPointsCount),
            D: 2 * (i % 2) - 1,
            force: 0.2 * rand() + 0.7,
            f: "hsla(0," + ~~(40 * rand() + 60) + "%," + ~~(60 * rand() + 20) + "%,.3)",
            trace: []
        };
        for (var k = 0; k < traceCount; k++) e[i].trace[k] = {x: x, y: y};
    }

    var config = {
        traceK: 0.4,
        timeDelta: 0.01
    };

    var time = 0;
    var loop = function () {
        var n = -Math.cos(time);
        pulse((1 + n) * .5, (1 + n) * .5);
        time += ((Math.sin(time)) < 0 ? 9 : (n > 0.8) ? .2 : 1) * config.timeDelta;
        // draw translucent black to create trailing effect
        ctx.fillStyle = "rgba(0,0,0,.1)";
        ctx.fillRect(0, 0, width, height);
        for (i = e.length; i--;) {
            var u = e[i];
            var q = targetPoints[u.q];
            var dx = u.trace[0].x - q[0];
            var dy = u.trace[0].y - q[1];
            var length = Math.sqrt(dx * dx + dy * dy);
            if (10 > length) {
                if (0.95 < rand()) {
                    u.q = ~~(rand() * heartPointsCount);
                }
                else {
                    if (0.99 < rand()) {
                        u.D *= -1;
                    }
                    u.q += u.D;
                    u.q %= heartPointsCount;
                    if (0 > u.q) {
                        u.q += heartPointsCount;
                    }
                }
            }
            u.vx += -dx / length * u.speed;
            u.vy += -dy / length * u.speed;
            u.trace[0].x += u.vx;
            u.trace[0].y += u.vy;
            u.vx *= u.force;
            u.vy *= u.force;
            for (k = 0; k < u.trace.length - 1;) {
                var T = u.trace[k];
                var N = u.trace[++k];
                N.x -= config.traceK * (N.x - T.x);
                N.y -= config.traceK * (N.y - T.y);
            }
            ctx.fillStyle = u.f;
            for (k = 0; k < u.trace.length; k++) {
                ctx.fillRect(u.trace[k].x, u.trace[k].y, 1, 1);
            }
        }
        //ctx.fillStyle = "rgba(255,255,255,1)";
        //for (i = u.trace.length; i--;) ctx.fillRect(targetPoints[i][0], targetPoints[i][1], 2, 2);

        window.requestAnimationFrame(loop, canvas);
    };
    loop();
};

var s = document.readyState;
if (s === 'complete' || s === 'loaded' || s === 'interactive') init();
else document.addEventListener('DOMContentLoaded', init, false);

// Falling messages feature - cycles through messages that fall down and disappear
;(function () {
    var messages = [
        'Nam 12A chúc các bạn nữ 12A mãi xinh đẹp!',
        'Chúc mừng ngày 8/3 — luôn tươi cười nhé!',
        'Chúc các bạn nữ 12A ngày càng xinh và rạng rỡ!',
        'Chúc các bạn nữ 12A một ngày 8/3 ngập tràn yêu thương!',
        'Mong mọi ước mơ của các bạn sớm thành hiện thực!',
        'Chúc các cô gái 12A luôn tự tin tỏa sáng!',
        'Gửi đến các bạn 12A nhiều niềm vui và tiếng cười!',
        'Hy vọng bạn sẽ có một năm cuối cấp đầy kỷ niệm đẹp!',
        'Chúc các bạn 12A học hành tiến bộ, rộn ràng niềm vui!',
        'Chúc các bạn luôn mạnh khỏe, trẻ trung và hạnh phúc!',
        'Chúc các bạn nghiêm túc học tốt nhưng vẫn giữ nét đáng yêu!',
        'Chúc các cô gái nụ cười luôn rạng rỡ như mặt trời!',
        'Chúc tình bạn 12A mãi bền chặt và ấm áp!',
        'Chúc các bạn được nhiều yêu thương và may mắn!',
        'Gửi lời chúc ngọt ngào đến từng cô gái lớp 12A!',
        'Chúc mọi kế hoạch đều thuận lợi và thành công vang dội!',
        'Chúc lớp 12A mỗi ngày đều đáng nhớ và tràn đầy năng lượng!',
        'Chúc các bạn có một ngày 8/3 thật ý nghĩa bên người thân!',
        'Chúc các bạn xinh tươi, thành công trên mọi nẻo đường!',
        'Gửi tới các bạn một trang web do nam 12A làm!'
    ];

    var container;
    var idx = 0;
    var gap = 1200; // ms between messages (spaced to avoid overlap)

    function ensureContainer() {
        if (!container) container = document.querySelector('.falling-container');
        if (!container) {
            container = document.createElement('div');
            container.className = 'falling-container';
            document.body.appendChild(container);
        }
    }

    function createMessage(text) {
        ensureContainer();
        var el = document.createElement('div');
        el.className = 'falling-message';
        el.textContent = text;
        // spread messages across the full page width (avoid edges)
        var pct = Math.floor(Math.random() * 84) + 8; // 8..91%
        el.style.left = pct + '%';
        // reset any horizontal jitter variable
        el.style.setProperty('--x', '0px');
        container.appendChild(el);
        // remove after animation ends
        el.addEventListener('animationend', function () {
            if (el && el.parentNode) el.parentNode.removeChild(el);
        });
    }

    function startCycle() {
        // create two messages each cycle, spaced slightly in time
        createMessage(messages[idx]);
        var next = (idx + 1) % messages.length;
        // small stagger so they don't overlap exactly
        setTimeout(function () { createMessage(messages[next]); }, 220);
        idx = (next + 1) % messages.length;
        setTimeout(startCycle, gap);
    }

    // start shortly after the page is ready and populate the screen so messages run across the page
    var initialPopulated = false;
    function startEverything() {
        // initial spread so the whole page shows messages — spawn slowly at first
        if (!initialPopulated) {
            for (var m = 0; m < messages.length; m++) {
                (function(i){ setTimeout(function(){ createMessage(messages[i]); }, i * 420); })(m);
            }
            initialPopulated = true;
        }
        startCycle();
    }

    if (document.readyState === 'complete' || document.readyState === 'interactive') {
        setTimeout(startEverything, 200);
    } else {
        document.addEventListener('DOMContentLoaded', function () { setTimeout(startEverything, 200); });
    }
    // floating hearts: spawn small hearts that float upward
    (function startHearts() {
        ensureContainer();
        var heartCount = 0;
        function createHeart() {
            var h = document.createElement('div');
            h.className = 'floating-heart';
            h.innerHTML = '❤';
            // random horizontal offset around center
            var jitter = Math.floor(Math.random() * 480) - 240; // -240..+239
            h.style.setProperty('--x', jitter + 'px');
            // position start near bottom quarter
            var vw = Math.max(document.documentElement.clientWidth || 0, window.innerWidth || 0);
            var startLeft = Math.floor(vw / 2) + jitter;
            h.style.left = '50%';
            container.appendChild(h);
            h.addEventListener('animationend', function () { if (h.parentNode) h.parentNode.removeChild(h); });
            heartCount++;
            // limit active hearts
            if (heartCount > 80) return;
        }
        // spawn hearts periodically
        setInterval(createHeart, 650);
    })();

    // falling hearts (top -> bottom) — spawn less frequently
    (function startFallingHearts() {
        ensureContainer();
        var fallingCount = 0;
        function createFallingHeart() {
            var fh = document.createElement('div');
            fh.className = 'falling-heart';
            fh.innerHTML = '❤';
            // random left percent across the page
            var pct = Math.floor(Math.random() * 84) + 8; // 8..91%
            fh.style.left = pct + '%';
            // small horizontal variance
            var jitter = Math.floor(Math.random() * 160) - 80;
            fh.style.setProperty('--x', jitter + 'px');
            // random duration to vary fall speed
            var dur = 3200 + Math.floor(Math.random() * 2200); // 3200..5400
            fh.style.animationDuration = dur + 'ms';
            container.appendChild(fh);
            fh.addEventListener('animationend', function () { if (fh.parentNode) fh.parentNode.removeChild(fh); });
            fallingCount++;
            if (fallingCount > 80) return;
        }
        setInterval(createFallingHeart, 900);
    })();

        // music removed per request
})();