import Image from "next/image"
import type { ProductKind } from "@/lib/catalog-meta"
import { productKindImages } from "@/lib/catalog-meta"

type Props = {
  kind: ProductKind | string
  tone: string
  image?: string
  alt?: string
}

export function ProductArtwork({ kind, tone, image, alt = "" }: Props) {
  const src = image ?? productKindImages[kind as ProductKind]

  if (src) {
    return (
      <div className={`product-art product-art-photo product-art-${kind}`} style={{ background: tone }}>
        <Image src={src} alt={alt} fill sizes="(max-width:768px) 50vw, 280px" className="product-photo" />
      </div>
    )
  }

  return (
    <div className={`product-art product-art-${kind}`} style={{ background: tone }} aria-hidden="true">
      <div className="art-glow" />
      {kind === "bullet" && (
        <div className="bullet-camera">
          <div className="camera-shade" />
          <div className="camera-body">
            <span />
            <i />
          </div>
          <div className="camera-mount" />
        </div>
      )}
      {kind === "dome" && (
        <div className="dome-camera">
          <div className="dome-top" />
          <div className="dome-glass">
            <i />
          </div>
          <div className="dome-base" />
        </div>
      )}
      {kind === "nvr" && (
        <div className="nvr-device">
          <div className="nvr-front">
            <span />
            <span />
            <i />
            <i />
            <b />
          </div>
          <div className="device-top" />
        </div>
      )}
      {kind === "drive" && (
        <div className="drive-device">
          <div className="drive-label">
            <span />
            <i />
            <b />
          </div>
          <div className="drive-hole" />
        </div>
      )}
      <span className="art-caption">
        {kind === "bullet" ? "SMART VISION" : kind === "dome" ? "360° COLOR" : kind === "nvr" ? "4K NETWORK" : "SURVEILLANCE"}
      </span>
    </div>
  )
}
