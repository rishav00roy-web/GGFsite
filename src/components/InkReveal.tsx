"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";

type Source = { src: string; srcSet?: string };

type Props = {
  ink: Source;
  wash: Source;
  arrival: string;
  width: number;
  height: number;
  alt: string;
  className?: string;
  /** Fired once the drawing is fully painted (or immediately when motion is off). */
  onDone?: () => void;
};

/**
 * Brush-pass reveal of an ink drawing, after the animate-ink-landscapes technique:
 * a fixed arrival map stores when the brush reaches each pixel; the ink contours
 * arrive first, the softer wash follows a little later. When the last stroke lands
 * the canvas is swapped for the finished plates so the drawing stays sharp.
 * Reduced motion, no WebGL, or a failed asset: the finished drawing shows at once.
 */
/** The hero drawing is about three quarters of the screen wide on desktop, full width on phones. */
const SIZES = "(min-width: 900px) 75vw, 110vw";

export default function InkReveal({ ink, wash, arrival, width, height, alt, className = "", onDone }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inkRef = useRef<HTMLImageElement>(null);
  const washRef = useRef<HTMLImageElement>(null);
  const [phase, setPhase] = useState<"idle" | "painting" | "done">("idle");
  const doneRef = useRef(onDone);
  useEffect(() => {
    doneRef.current = onDone;
  }, [onDone]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const finish = () => {
      setPhase("done");
      doneRef.current?.();
    };
    if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return finish();
    // Phones show the drawing much smaller: paint at a lower resolution there.
    if (window.innerWidth < 900) {
      canvas.width = 1000;
      canvas.height = Math.round((1000 * height) / width);
    }
    const gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false });
    if (!gl) return finish();

    let killed = false;
    let tween: gsap.core.Tween | null = null;

    const load = (src: string) =>
      new Promise<HTMLImageElement>((res, rej) => {
        const im = new Image();
        im.decoding = "async";
        im.onload = () => res(im);
        im.onerror = rej;
        im.src = src;
      });

    const vs = `attribute vec2 p; varying vec2 uv; void main(){ uv = p * .5 + .5; uv.y = 1. - uv.y; gl_Position = vec4(p, 0., 1.); }`;
    const fs = `precision mediump float; varying vec2 uv;
      uniform sampler2D uInk, uWash, uArr; uniform float uT;
      void main(){
        float a = texture2D(uArr, uv).r;
        float inkK = smoothstep(a, a + .035, uT * 1.3);
        float washK = smoothstep(a, a + .12, uT * 1.5 - .38);
        vec4 w = texture2D(uWash, uv); vec4 k = texture2D(uInk, uv);
        float wa = w.a * washK; float ka = k.a * inkK;
        vec3 col = w.rgb * wa; float al = wa;
        col = k.rgb * ka + col * (1. - ka); al = ka + al * (1. - ka);
        gl_FragColor = vec4(col, al);
      }`;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || "shader");
      return s;
    };

    // Paint with the same files the plates picked from srcset (the phone size on phones).
    Promise.all([load(inkRef.current?.currentSrc || ink.src), load(washRef.current?.currentSrc || wash.src), load(arrival)])
      .then(([iInk, iWash, iArr]) => {
        if (killed) return;
        const prog = gl.createProgram()!;
        gl.attachShader(prog, compile(gl.VERTEX_SHADER, vs));
        gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fs));
        gl.linkProgram(prog);
        gl.useProgram(prog);
        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(prog, "p");
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        [iInk, iWash, iArr].forEach((im, i) => {
          const t = gl.createTexture();
          gl.activeTexture(gl.TEXTURE0 + i);
          gl.bindTexture(gl.TEXTURE_2D, t);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
        });
        gl.uniform1i(gl.getUniformLocation(prog, "uInk"), 0);
        gl.uniform1i(gl.getUniformLocation(prog, "uWash"), 1);
        gl.uniform1i(gl.getUniformLocation(prog, "uArr"), 2);
        const uT = gl.getUniformLocation(prog, "uT");
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clearColor(0, 0, 0, 0);
        const draw = (t: number) => {
          gl.clear(gl.COLOR_BUFFER_BIT);
          gl.uniform1f(uT, t);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        };
        draw(0);
        setPhase("painting");
        const state = { t: 0 };
        tween = gsap.to(state, {
          t: 1,
          duration: 4.6,
          delay: 0.35,
          ease: "power1.inOut",
          onUpdate: () => draw(state.t),
          onComplete: finish,
        });
      })
      .catch(finish);

    return () => {
      killed = true;
      tween?.kill();
    };
  }, [ink.src, wash.src, arrival, width, height]);

  return (
    <div className={`ink-reveal ${className}`} data-phase={phase}>
      {/* Finished plates: visible before JS, with reduced motion, and after the last stroke. */}
      <img ref={washRef} {...wash} sizes={SIZES} alt="" width={width} height={height} className="plate" aria-hidden="true" fetchPriority="high" />
      <img ref={inkRef} {...ink} sizes={SIZES} alt={alt} width={width} height={height} className="plate" fetchPriority="high" />
      <canvas ref={canvasRef} width={Math.round(width * 0.75)} height={Math.round(height * 0.75)} className="plate" aria-hidden="true" />
    </div>
  );
}
