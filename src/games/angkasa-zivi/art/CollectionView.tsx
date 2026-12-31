/* ZivPlay — Angkasa Zivi: tampilan Koleksi Planet tersimpan */
import React, { useState } from 'react';
import { motion } from 'motion/react';
import { UiIcon } from '../../../shared/art/sharedArt';
import { PLANETS } from '../logic/spaceData';
import type { PlanetDef, SpaceProgressState } from '../logic/types';
import { CreatureArt } from './CreatureArt';
import { PlanetArt } from './PlanetArt';
import { SpaceIcon } from './SpaceIcons';
import styles from '../styles/angkasaZivi.module.css';

interface CollectionViewProps {
  progress: SpaceProgressState;
  onVisitPlanet: (index: number) => void;
  onBack: () => void;
}

export const CollectionView: React.FC<CollectionViewProps> = ({
  progress,
  onVisitPlanet,
  onBack
}) => {
  const [selectedPlanet, setSelectedPlanet] = useState<PlanetDef | null>(null);
  const savedCount = Object.keys(progress.savedPlanets).length;

  return (
    <section className={styles.collectionSection} aria-label="Koleksi Planet">
      <div className={styles.panelHeader}>
        <div className={styles.panelTitleRow}>
          <span className={styles.headerIcon}>
            <SpaceIcon name="album" />
          </span>
          <div>
            <h2 className={styles.panelTitle}>Koleksi Planet</h2>
            <p className={styles.panelSub}>
              {savedCount}/{PLANETS.length} planet tersimpan
            </p>
          </div>
        </div>
        <button id="btn-space-collection-back" type="button" className={styles.secondaryBtn} onClick={onBack}>
          <span>Kembali</span>
        </button>
      </div>

      <div className={styles.collectionGrid}>
        {PLANETS.map((planet, idx) => {
          const saved = progress.savedPlanets[planet.id];
          const isCollected = Boolean(saved);
          return (
            <motion.button
              key={planet.id}
              id={`collection-card-${planet.id}`}
              type="button"
              className={`${styles.collectionCard} ${isCollected ? styles.collectionCardSaved : ''}`}
              onClick={() => (isCollected ? setSelectedPlanet(planet) : onVisitPlanet(idx))}
              whileHover={{ y: -3, scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
            >
              <div className={styles.collectionPlanetWrap}>
                <PlanetArt
                  planet={planet}
                  treasures={saved?.treasures ?? []}
                  sparkle={isCollected}
                  dim={!isCollected}
                />
              </div>
              <span className={styles.collectionCardName}>{planet.shortName}</span>
              {isCollected ? (
                <div className={styles.collectionBadgeRow}>
                  <span className={styles.miniCreatureIcon}>
                    <CreatureArt planet={planet} happy />
                  </span>
                  <span className={styles.countTag}>
                    {saved?.treasures.length ?? 0} harta
                  </span>
                </div>
              ) : (
                <span className={styles.visitTag}>Kunjungi</span>
              )}
              {isCollected && (
                <span className={styles.doneCheckBadge}>
                  <UiIcon name="check" />
                </span>
              )}
            </motion.button>
          );
        })}
      </div>

      {selectedPlanet && (
        <div className={styles.modalBackdrop} onClick={() => setSelectedPlanet(null)}>
          <motion.div
            className={styles.modalCard}
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.modalVisualRow}>
              <div className={styles.modalPlanet}>
                <PlanetArt
                  planet={selectedPlanet}
                  treasures={progress.savedPlanets[selectedPlanet.id]?.treasures ?? []}
                  sparkle
                />
              </div>
              <div className={styles.modalCreature}>
                <CreatureArt planet={selectedPlanet} happy />
                <span className={styles.creatureNameTag}>{selectedPlanet.creatureName}</span>
              </div>
            </div>
            <h3 className={styles.modalTitle}>{selectedPlanet.name}</h3>
            <p className={styles.modalSub}>
              Rasi: {selectedPlanet.constellationName} • {(progress.savedPlanets[selectedPlanet.id]?.treasures ?? []).length} harta orbit
            </p>
            <div className={styles.modalActions}>
              <button
                type="button"
                className={styles.primaryBtn}
                onClick={() => {
                  const idx = PLANETS.findIndex((p) => p.id === selectedPlanet.id);
                  setSelectedPlanet(null);
                  onVisitPlanet(Math.max(0, idx));
                }}
              >
                <span className={styles.btnInlineIcon}><SpaceIcon name="launch" /></span>
                <span>Kunjungi Lagi</span>
              </button>
              <button type="button" className={styles.secondaryBtn} onClick={() => setSelectedPlanet(null)}>
                <span>Tutup</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </section>
  );
};
