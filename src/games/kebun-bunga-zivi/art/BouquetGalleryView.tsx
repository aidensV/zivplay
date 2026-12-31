/* ZivPlay — Kebun Bunga Zivi: galeri buket kreatif tersimpan */
import React, { useState } from 'react';
import { motion } from 'motion/react';
import { UiIcon } from '../../../shared/art/sharedArt';
import { FLOWERS } from '../logic/gardenData';
import type { FlowerId, SavedBouquetSnapshot } from '../logic/types';
import { BouquetArt, ButterflySvg } from './FlowerArt';
import { GardenIcon } from './GardenIcons';
import styles from '../styles/kebunBungaZivi.module.css';

interface BouquetGalleryViewProps {
  savedBouquets: Partial<Record<FlowerId, SavedBouquetSnapshot>>;
  onOpenChapter: (chapterIndex: number) => void;
  onBack: () => void;
}

export const BouquetGalleryView: React.FC<BouquetGalleryViewProps> = ({
  savedBouquets,
  onOpenChapter,
  onBack
}) => {
  const [selectedId, setSelectedId] = useState<FlowerId | null>(null);
  const selectedSnap = selectedId ? savedBouquets[selectedId] : null;
  const selectedDef = selectedId ? FLOWERS.find((f) => f.id === selectedId) : null;
  const count = Object.keys(savedBouquets).length;

  return (
    <section className={styles.gallerySection} aria-label="Galeri buket bunga">
      <div className={styles.sectionHeader}>
        <div>
          <h2 className={styles.sectionTitle}>Galeri Buket</h2>
          <span className={styles.sectionSub}>
            {count === 0
              ? 'Rangkai buket pertamamu agar terpajang di sini!'
              : `${count}/12 buket kreatif tersimpan!`}
          </span>
        </div>
        <button type="button" className={styles.primaryBtn} onClick={onBack}>
          <span className={styles.btnInlineIcon}><GardenIcon name="list" /></span>
          <span>Pilih Kebun</span>
        </button>
      </div>

      <div className={styles.galleryGrid}>
        {FLOWERS.map((f, idx) => {
          const snap = savedBouquets[f.id];
          return (
            <button
              key={f.id}
              type="button"
              className={`${styles.galleryCard} ${snap ? styles.galleryCardDone : styles.galleryCardEmpty}`}
              onClick={() => (snap ? setSelectedId(f.id) : onOpenChapter(idx))}
              aria-label={snap ? `Lihat buket ${f.name}` : `Tanam ${f.name}`}
            >
              <div className={styles.galleryArt}>
                <BouquetArt
                  wrapColor={snap?.wrapColor ?? f.defaultWrap}
                  ribbonColor={snap?.ribbonColor ?? f.defaultRibbon}
                  items={
                    snap?.items ?? [
                      {
                        id: `placeholder-${f.id}`,
                        kind: 'flower',
                        itemId: f.id,
                        xPct: 50,
                        yPct: 40,
                        scale: 1,
                        rotation: 0
                      }
                    ]
                  }
                />
              </div>
              <span className={styles.cardName}>{f.shortName}</span>
              {snap && (
                <span className={styles.cardCornerBadge} aria-hidden="true">
                  <UiIcon name="check" />
                </span>
              )}
            </button>
          );
        })}
      </div>

      {selectedSnap && selectedDef && (
        <motion.div
          className={styles.helpBackdrop}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => setSelectedId(null)}
        >
          <motion.div
            className={styles.helpModal}
            initial={{ scale: 0.88 }}
            animate={{ scale: 1 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ position: 'relative', width: 200 }}>
              <BouquetArt
                wrapColor={selectedSnap.wrapColor}
                ribbonColor={selectedSnap.ribbonColor}
                items={selectedSnap.items}
              />
              <motion.span
                style={{ position: 'absolute', top: 6, right: -8, width: 42 }}
                animate={{ y: [0, -8, 0], rotate: [-8, 8, -8] }}
                transition={{ duration: 2.2, repeat: Infinity }}
              >
                <ButterflySvg color="#FF8AB8" />
              </motion.span>
            </div>
            <h3 className={styles.helpTitle}>Buket {selectedDef.name}</h3>
            <p className={styles.helpDesc}>{selectedSnap.items.length} bunga &amp; hiasan buatanmu!</p>
            <button type="button" className={styles.primaryBtn} onClick={() => setSelectedId(null)}>
              <span>Tutup</span>
            </button>
          </motion.div>
        </motion.div>
      )}
    </section>
  );
};
