export function ProductArtwork({ kind, tone }: { kind: string; tone: string }) {
  return <div className={`product-art product-art-${kind}`} style={{ background: tone }} aria-hidden="true">
    <div className="art-glow" />
    {kind === "bullet" && <div className="bullet-camera"><div className="camera-shade"/><div className="camera-body"><span/><i/></div><div className="camera-mount"/></div>}
    {kind === "dome" && <div className="dome-camera"><div className="dome-top"/><div className="dome-glass"><i/></div><div className="dome-base"/></div>}
    {kind === "nvr" && <div className="nvr-device"><div className="nvr-front"><span/><span/><i/><i/><b/></div><div className="device-top"/></div>}
    {kind === "drive" && <div className="drive-device"><div className="drive-label"><span/><i/><b/></div><div className="drive-hole"/></div>}
    <span className="art-caption">{kind === "bullet" ? "SMART VISION" : kind === "dome" ? "360° COLOR" : kind === "nvr" ? "4K NETWORK" : "SURVEILLANCE"}</span>
  </div>
}
