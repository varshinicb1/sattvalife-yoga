import type { RefObject } from 'react';

export function CameraView({ 
  videoRef, 
  canvasRef 
}: { 
  videoRef: RefObject<HTMLVideoElement | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
}) {
  /* object-contain: show the whole frame the model sees, so nobody's feet are cropped off */
  return (
    <>
      <video
        ref={videoRef}
        playsInline
        muted
        className="absolute inset-0 w-full h-full object-contain -scale-x-100"
      />
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full object-contain -scale-x-100 pointer-events-none"
      />
    </>
  );
}
