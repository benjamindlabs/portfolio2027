import { DEPTH_STRENGTH } from "../config";

/* ────────────────────────────────────────────────────────────────────────────
   WebGL 1 cave renderer: cover-fitted colour frame + depth-map parallax.
   Context: { alpha: false, antialias: false, preserveDrawingBuffer: true }
   (the glass copies read this canvas every frame).
   ──────────────────────────────────────────────────────────────────────────── */

const VERT = `
attribute vec2 aPosition;
varying vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const FRAG = `
precision highp float;
uniform sampler2D uColor;
uniform sampler2D uDepth;
uniform vec2 uPointer;
uniform vec2 uStrength;
uniform vec2 uCoverScale;
varying vec2 vUv;
void main() {
  vec2 uv = (vUv - 0.5) * uCoverScale + 0.5;
  float depth = texture2D(uDepth, uv).r;
  vec2 displaced = uv + uPointer * uStrength * (depth - 0.5) * 2.0;
  displaced = clamp(displaced, vec2(0.008), vec2(0.992));
  gl_FragColor = texture2D(uColor, displaced);
}`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type)!;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(sh) ?? "shader compile error");
  }
  return sh;
}

export class DepthRenderer {
  canvas: HTMLCanvasElement | null = null;
  private gl: WebGLRenderingContext | null = null;
  private program: WebGLProgram | null = null;
  private buffer: WebGLBuffer | null = null;
  private colorTex: WebGLTexture | null = null;
  private depthTex: WebGLTexture | null = null;
  private uPointer = { location: null as WebGLUniformLocation | null, x: 0, y: 0 };
  private uStrengthLoc: WebGLUniformLocation | null = null;
  private uCoverLoc: WebGLUniformLocation | null = null;
  private lastColor: HTMLImageElement | null = null;
  private lastDepth: HTMLImageElement | null = null;

  attach(host: HTMLDivElement) {
    const canvas = document.createElement("canvas");
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", "Journey through an ice cave");
    canvas.style.display = "block";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    host.appendChild(canvas);
    this.canvas = canvas;

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      preserveDrawingBuffer: true,
    });
    if (!gl) throw new Error("WebGL unavailable");
    this.gl = gl;

    const program = gl.createProgram()!;
    gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERT));
    gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) ?? "link error");
    }
    this.program = program;
    gl.useProgram(program);

    // full-screen triangle pair
    const buffer = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([
        -1, -1, 1, -1, -1, 1,
        -1, 1, 1, -1, 1, 1,
      ]),
      gl.STATIC_DRAW,
    );
    this.buffer = buffer;
    const loc = gl.getAttribLocation(program, "aPosition");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    this.colorTex = this.makeTexture();
    this.depthTex = this.makeTexture();
    this.uPointer.location = gl.getUniformLocation(program, "uPointer");
    this.uStrengthLoc = gl.getUniformLocation(program, "uStrength");
    this.uCoverLoc = gl.getUniformLocation(program, "uCoverScale");
    gl.uniform2f(this.uStrengthLoc, DEPTH_STRENGTH.x, DEPTH_STRENGTH.y);
    gl.uniform1i(gl.getUniformLocation(program, "uColor"), 0);
    gl.uniform1i(gl.getUniformLocation(program, "uDepth"), 1);
  }

  private makeTexture(): WebGLTexture {
    const gl = this.gl!;
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    return tex;
  }

  /** Drawing buffer = CSS size × min(devicePixelRatio, 2). */
  setSize() {
    const canvas = this.canvas;
    if (!canvas || !this.gl) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round((canvas.clientWidth || 1) * dpr));
    const h = Math.max(1, Math.round((canvas.clientHeight || 1) * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    this.gl.viewport(0, 0, w, h);
  }

  private upload(tex: WebGLTexture, unit: number, img: HTMLImageElement) {
    const gl = this.gl!;
    gl.activeTexture(unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  }

  draw(
    color: HTMLImageElement,
    depth: HTMLImageElement,
    pointerX: number,
    pointerY: number,
  ) {
    const gl = this.gl;
    const canvas = this.canvas;
    if (!gl || !canvas) return;
    if (canvas.width < 2 || canvas.height < 2) return;

    // upload only when the frame changes
    if (color !== this.lastColor) {
      this.upload(this.colorTex!, gl.TEXTURE0, color);
      this.lastColor = color;
    }
    if (depth !== this.lastDepth) {
      this.upload(this.depthTex!, gl.TEXTURE1, depth);
      this.lastDepth = depth;
    }

    // cover-fit: image is 1920 × 1080
    const view = canvas.width / canvas.height;
    const image = 1920 / 1080;
    if (view > image) {
      gl.uniform2f(this.uCoverLoc, 1, image / view);
    } else {
      gl.uniform2f(this.uCoverLoc, view / image, 1);
    }

    gl.uniform2f(this.uPointer.location, pointerX, pointerY);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  dispose() {
    const gl = this.gl;
    if (gl) {
      if (this.colorTex) gl.deleteTexture(this.colorTex);
      if (this.depthTex) gl.deleteTexture(this.depthTex);
      if (this.program) gl.deleteProgram(this.program);
      if (this.buffer) gl.deleteBuffer(this.buffer);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    }
    this.canvas?.remove();
    this.canvas = null;
    this.gl = null;
  }
}
