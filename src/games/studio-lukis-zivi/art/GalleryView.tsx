/* ZivPlay — Studio Lukis Zivi: Galeri Karya Anak tersimpan */
import React, { useState } from 'react';
import { motion } from 'motion/react';
import { UiIcon } from '../../../shared/art/sharedArt';
import { ART_THEMES } from '../logic/studioData';
import type { ArtThemeDef, StudioProgressState } from '../logic/types';
import { ArtworkPreview } from './ArtworkPreview';
import { StudioIcon } from './StudioIcons';
import styles from '../styles/studioLukis.module.css';

interface GalleryViewProps {
  progress: StudioProgressState;
  onEditTheme: (index: number) => void;
  onBack: () => void;
}

export const GalleryView: React.FC<GalleryViewProps> = ({
  progress,
  onEditTheme,
  onBack
}) => {
  const [selectedTheme, setSelectedTheme] = useState<ArtThemeDef | null>(null);
  const savedCount = Object.keys(progress.gallery).length;

  return (
    <section className={styles.gallerySection} aria-label="Galeri Karya Anak">
      <div className={styles.panelHeader}>
        <div className={styles.panelTitleRow}>
          <span className={styles.headerIcon}>
            <StudioIcon name="gallery" />
          </span>
          <div>
            <h2 className={styles.panelTitle}>Galeri Karya</h2>
            <p className={styles.panelSub}>
              {savedCount}/{ART_THEMES.length} lukisan tersimpan
            </p>
          </div>
        </div>
        <button id="btn-studio-gallery-back" type="button" className={styles.secondaryBtn} onClick={onBack}>
          <span>Kembali</span>
        </button>
      </div>

      <div className={styles.galleryGrid}>
        {ART_THEMES.map((theme, idx) => {
          const art = progress.gallery[theme.id];
          return (
            <motion.button
              key={theme.id}
              id={`gallery-card-${theme.id}`}
              type="button"
              className={`${styles.galleryCard} ${art ? styles.galleryCardSaved : ''}`}
              onClick={() => (art ? setSelectedTheme(theme) : onEditTheme(idx))}
              whileHover={{ y: -3, scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
            >
              {art ? (
                <div className={styles.galleryPreviewWrap}>
                  <ArtworkPreview artwork={art} showFrame />
                </div>
              ) : (
                <div className={styles.galleryEmptySlot}>
                  <span className={styles.emptyIcon}><StudioIcon name="draw" /></span>
                  <span className={styles.emptyText}>Belum dilukis</span>
                </div>
              )}
              <span className={styles.galleryCardName}>{theme.shortName}</span>
              {art && (
                <span className={styles.doneCheckBadge}>
                  <UiIcon name="check" />
                </span>
              )}
            </motion.button>
          );
        })}
      </div>

      {selectedTheme && progress.gallery[selectedTheme.id] && (
        <div className={styles.modalBackdrop} onClick={() => setSelectedTheme(null)}>
          <motion.div
            className={styles.modalCard}
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.modalArtworkWrap}>
              <ArtworkPreview artwork={progress.gallery[selectedTheme.id]!} showFrame />
            </div>
            <h3 className={styles.modalTitle}>{selectedTheme.name}</h3>
            <p className={styles.modalSub}>
              {progress.gallery[selectedTheme.id]!.strokes.length} goresan •{' '}
              {progress.gallery[selectedTheme.id]!.stamps.length} cap •{' '}
              {progress.gallery[selectedTheme.id]!.stickers.length} stiker
            </p>
            <div className={styles.modalActions}>
              <button
                type="button"
                className={styles.primaryBtn}
                onClick={() => {
                  const idx = ART_THEMES.findIndex((t) => t.id === selectedTheme.id);
                  setSelectedTheme(null);
                  onEditTheme(Math.max(0, idx));
                }}
              >
                <span className={styles.btnInlineIcon}><StudioIcon name="draw" /></span>
                <span>Lukis Lagi</span>
              </button>
              <button type="button" className={styles.secondaryBtn} onClick={() => setSelectedTheme(null)}>
                <span>Tutup</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </section>
  );
};
