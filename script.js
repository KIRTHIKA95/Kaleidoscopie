const canvas = document.getElementById('c');
const gl = canvas.getContext('webgl');

const zoom = document.getElementById('zoom');
const zoomVal = document.getElementById('zoomVal');
const speed = document.getElementById('speed');
const speedVal = document.getElementById('speedVal');
const circles = document.getElementById('circles');
const circlesVal = document.getElementById('circlesVal');
const layers = document.getElementById('layers');
const layersVal = document.getElementById('layersVal');

zoom.addEventListener('input', function() {
  zoomVal.textContent = (zoom.value / 10).toFixed(1);
});

speed.addEventListener('input', function() {
  speedVal.textContent = (speed.value / 10).toFixed(1);
});

circles.addEventListener('input', function() {
  circlesVal.textContent = circles.value;
});

layers.addEventListener('input', function() {
  layersVal.textContent = layers.value;
});

const vsSource = `
  attribute vec2 a_pos;
  void main() {
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

const fsSource = `
  precision highp float;
  uniform vec2 u_res;
  uniform float u_time;
  uniform float u_zoom;
  uniform float u_speed;
  uniform float u_circles;
  uniform int u_layers;

  vec3 palette(float t) {
    vec3 a = vec3(0.5, 0.5, 0.5);
    vec3 b = vec3(0.5, 0.5, 0.5);
    vec3 c = vec3(1.0, 1.0, 1.0);
    vec3 d = vec3(0.0, 0.33, 0.67);
    return a + b * cos(6.28318 * (c * t + d));
  }

  void main() {
    vec2 uv = (gl_FragCoord.xy * 2.0 - u_res.xy) / u_res.y;
    vec2 uv0 = uv;
    vec3 finalColor = vec3(0.0);

    for (int i = 0; i < 6; i++) {
      if (i >= u_layers) {
        break;
      }

      uv = fract(uv * u_zoom) - 0.5;
      float d = length(uv) * exp(-length(uv0));
      vec3 col = palette(length(uv0) + float(i) * 0.4 + u_time * u_speed);

      d = sin(d * u_circles + u_time * u_speed * 8.0) / u_circles;
      d = abs(d);
      d = 0.01 / d;

      finalColor += col * d;
    }

    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

const vs = gl.createShader(gl.VERTEX_SHADER);
gl.shaderSource(vs, vsSource);
gl.compileShader(vs);

const fs = gl.createShader(gl.FRAGMENT_SHADER);
gl.shaderSource(fs, fsSource);
gl.compileShader(fs);

const prog = gl.createProgram();
gl.attachShader(prog, vs);
gl.attachShader(prog, fs);
gl.linkProgram(prog);
gl.useProgram(prog);

const buf = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, buf);
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);

const loc = gl.getAttribLocation(prog, 'a_pos');
gl.enableVertexAttribArray(loc);
gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

const uRes = gl.getUniformLocation(prog, 'u_res');
const uTime = gl.getUniformLocation(prog, 'u_time');
const uZoom = gl.getUniformLocation(prog, 'u_zoom');
const uSpeed = gl.getUniformLocation(prog, 'u_speed');
const uCircles = gl.getUniformLocation(prog, 'u_circles');
const uLayers = gl.getUniformLocation(prog, 'u_layers');

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  gl.viewport(0, 0, canvas.width, canvas.height);
}
window.addEventListener('resize', resize);
resize();

let startTime = performance.now();

function render() {
  let currentTime = performance.now();
  let t = (currentTime - startTime) / 1000;

  gl.uniform2f(uRes, canvas.width, canvas.height);
  gl.uniform1f(uTime, t);
  gl.uniform1f(uZoom, parseFloat(zoom.value) / 10);
  gl.uniform1f(uSpeed, parseFloat(speed.value) / 10);
  gl.uniform1f(uCircles, parseFloat(circles.value));
  gl.uniform1i(uLayers, parseInt(layers.value));

  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  requestAnimationFrame(render);
}
render();