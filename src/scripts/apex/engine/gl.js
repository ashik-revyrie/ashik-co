/**
 * WebGL boilerplate, kept honest: context, program compilation with
 * real error surfacing, interleaved buffer helpers. Nothing clever.
 */

export function getContext(canvas) {
  const opts = {
    alpha: false,
    antialias: true,
    depth: true, // opaque surfaces occlude; light is additive on top
    stencil: false,
    powerPreference: 'low-power',
    preserveDrawingBuffer: false,
  };
  const gl = canvas.getContext('webgl', opts) || canvas.getContext('experimental-webgl', opts);
  return gl || null;
}

export function createProgram(gl, vsSource, fsSource) {
  const compile = (type, source) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(shader);
      gl.deleteShader(shader);
      throw new Error(`[apex] shader compile failed: ${log}`);
    }
    return shader;
  };

  const program = gl.createProgram();
  gl.attachShader(program, compile(gl.VERTEX_SHADER, vsSource));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fsSource));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(`[apex] program link failed: ${gl.getProgramInfoLog(program)}`);
  }
  return program;
}

/**
 * Upload an interleaved Float32Array and describe its layout once.
 * layout: [{ name, size }] in order. Returns { bind(), count }.
 */
export function createMesh(gl, program, data, layout, verticesPerItem = 1) {
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);

  const stride = layout.reduce((s, a) => s + a.size, 0) * 4;
  const attribs = [];
  let offset = 0;
  for (const a of layout) {
    const loc = gl.getAttribLocation(program, a.name);
    attribs.push({ loc, size: a.size, offset });
    offset += a.size * 4;
  }

  const count = data.length / (stride / 4);

  return {
    count,
    verticesPerItem,
    bind() {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      for (const a of attribs) {
        if (a.loc < 0) continue; // attribute optimized out — fine
        gl.enableVertexAttribArray(a.loc);
        gl.vertexAttribPointer(a.loc, a.size, gl.FLOAT, false, stride, a.offset);
      }
    },
    dispose() {
      gl.deleteBuffer(buffer);
    },
  };
}

/** Collect uniform locations by name once. */
export function uniforms(gl, program, names) {
  const out = {};
  for (const n of names) out[n] = gl.getUniformLocation(program, n);
  return out;
}
