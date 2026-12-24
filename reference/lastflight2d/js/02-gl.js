'use strict';
// ---------- thin WebGL2 layer ----------
let gl = null, GLX = {};
function initGL(canvas) {
  gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: FLAGS.has('test') });
  if (!gl) return false;
  GLX.cbf = gl.getExtension('EXT_color_buffer_float'); GLX.cbh = gl.getExtension('EXT_color_buffer_half_float'); gl.getExtension('OES_texture_float_linear');
  GLX.aniso = gl.getExtension('EXT_texture_filter_anisotropic'); GLX.maxAniso = GLX.aniso ? gl.getParameter(GLX.aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT) : 1;
  GLX.hdr = !!(GLX.cbf || GLX.cbh); GLX.maxS = gl.getParameter(gl.MAX_SAMPLES);
  return true;
}
function program(name, vs, fs, defs = '') {
  const head = '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2DArray;precision highp sampler2D;precision highp sampler2DShadow;\n' + defs + '\n';
  const mk = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, head + src); gl.compileShader(s); return s; };
  const v = mk(gl.VERTEX_SHADER, vs), f = mk(gl.FRAGMENT_SHADER, fs), p = gl.createProgram();
  gl.attachShader(p, v); gl.attachShader(p, f); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    const e = s => { const l = gl.getShaderInfoLog(s); return l ? l : ''; };
    const msg = name + ': ' + e(v) + e(f) + (gl.getProgramInfoLog(p) || ''); console.error('SHADER ' + msg); throw new Error('SHADER ' + msg);
  }
  gl.deleteShader(v); gl.deleteShader(f);
  const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); let unit = 0; gl.useProgram(p);
  for (let i = 0; i < n; i++) {
    const a = gl.getActiveUniform(p, i), nm = a.name.replace(/\[0\]$/, ''), loc = gl.getUniformLocation(p, a.name); u[nm] = loc;
    if (a.type === gl.SAMPLER_2D || a.type === gl.SAMPLER_2D_ARRAY || a.type === gl.SAMPLER_2D_SHADOW) { u['$' + nm] = unit; gl.uniform1i(loc, unit); unit += 1; }
  }
  return { p, u, name };
}
const Tex = {
  make(target, w, h, ifmt, fmt, type, data, o = {}) {
    const t = gl.createTexture(); gl.bindTexture(target, t);
    if (target === gl.TEXTURE_2D_ARRAY) gl.texStorage3D(target, o.levels || 1, ifmt, w, h, o.layers);
    else if (o.levels) { gl.texStorage2D(target, o.levels, ifmt, w, h); if (data) gl.texSubImage2D(target, 0, 0, 0, w, h, fmt, type, data); }
    else gl.texImage2D(target, 0, ifmt, w, h, 0, fmt, type, data || null);
    gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, o.min || (o.levels > 1 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR)); gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, o.mag || gl.LINEAR);
    gl.texParameteri(target, gl.TEXTURE_WRAP_S, o.wrap || gl.CLAMP_TO_EDGE); gl.texParameteri(target, gl.TEXTURE_WRAP_T, o.wrap || gl.CLAMP_TO_EDGE);
    if (o.aniso && GLX.aniso) gl.texParameterf(target, GLX.aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(o.aniso, GLX.maxAniso));
    return t;
  },
  hdr(w, h, o) { return GLX.hdr ? Tex.make(gl.TEXTURE_2D, w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, null, o) : Tex.make(gl.TEXTURE_2D, w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, null, o); },
  bind(pr, name, target, tex) { const u = pr.u['$' + name]; if (u === undefined) return; gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(target, tex); }
};
function fbo(color, depth, stencil) {
  const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); const cs = Array.isArray(color) ? color : color ? [color] : [];
  cs.forEach((c, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, c, 0));
  if (cs.length > 1) gl.drawBuffers(cs.map((_, i) => gl.COLOR_ATTACHMENT0 + i)); if (!cs.length) { gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); }
  if (depth) gl.framebufferTexture2D(gl.FRAMEBUFFER, stencil ? gl.DEPTH_STENCIL_ATTACHMENT : gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0);
  return f;
}
// full-screen triangle
let _fsq = null; const FSQ_VS = 'out vec2 vUV;void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));vUV=p;gl_Position=vec4(p*2.-1.,0.,1.);}';
function fsq() { if (!_fsq) _fsq = gl.createVertexArray(); gl.bindVertexArray(_fsq); gl.drawArrays(gl.TRIANGLES, 0, 3); }
