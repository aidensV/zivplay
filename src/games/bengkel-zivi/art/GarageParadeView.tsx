/* ZivPlay — Bengkel Zivi: koleksi kendaraan buatan bergerak di lintasan bukit */
import React, { useState } from 'react';
import { motion } from 'motion/react';
import { UiIcon } from '../../../shared/art/sharedArt';
import { VEHICLES } from '../logic/workshopData';
import type { SavedVehicleSnapshot, VehicleId } from '../logic/types';
import { VehicleArt } from './VehicleArt';
import { WorkshopIcon } from './WorkshopIcons';
import styles from '../styles/bengkelZivi.module.css';

interface GarageParadeViewProps {
  savedVehicles: Partial<Record<VehicleId, SavedVehicleSnapshot>>;
  onHonk: (vehicleName: string) => void;
  onSelectVehicle: (vehicleIndex: number) => void;
  onBack: () => void;
}

export const GarageParadeView: React.FC<GarageParadeViewProps> = ({
  savedVehicles,
  onHonk,
  onSelectVehicle,
  onBack
}) => {
  const [nightMode, setNightMode] = useState(false);
  const [paused, setPaused] = useState(false);
  const [honkId, setHonkId] = useState<VehicleId | null>(null);

  const builtList = VEHICLES.filter((v) => Boolean(savedVehicles[v.id]));

  const handleTapVehicle = (vId: VehicleId, name: string) => {
    setHonkId(vId);
    onHonk(name);
    setTimeout(() => setHonkId((cur) => (cur === vId ? null : cur)), 520);
  };

  return (
    <section className={styles.garageSection} aria-label="Garasi kendaraan bergerak">
      <div className={styles.garageHeader}>
        <div>
          <h2 className={styles.sectionTitle}>Garasi Jalan</h2>
          <span className={styles.sectionSub}>
            {builtList.length === 0
              ? 'Rakit kendaraan pertamamu agar melaju di sini!'
              : `${builtList.length} kendaraan buatanmu melaju ceria! Ketuk untuk klakson!`}
          </span>
        </div>
        <div className={styles.garageControls}>
          <button
            type="button"
            className={styles.secondaryBtn}
            onClick={() => setNightMode((n) => !n)}
            aria-label={nightMode ? 'Ubah ke siang' : 'Ubah ke malam'}
          >
            <span className={styles.btnInlineIcon}>
              <WorkshopIcon name={nightMode ? 'sun' : 'moon'} />
            </span>
            <span>{nightMode ? 'Siang' : 'Malam'}</span>
          </button>
          <button
            type="button"
            className={styles.secondaryBtn}
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? 'Jalankan kendaraan' : 'Berhenti sebentar'}
          >
            <span>{paused ? 'Jalan!' : 'Berhenti'}</span>
          </button>
          <button type="button" className={styles.primaryBtn} onClick={onBack}>
            <span className={styles.btnInlineIcon}><WorkshopIcon name="list" /></span>
            <span>Pilih</span>
          </button>
        </div>
      </div>

      {/* Trek bukit bergerak */}
      <div className={`${styles.paradeTrack} ${nightMode ? styles.paradeNight : ''}`}>
        <div className={styles.paradeSkyDeco} aria-hidden="true">
          <div className={styles.paradeOrb}>
            <WorkshopIcon name={nightMode ? 'moon' : 'sun'} />
          </div>
        </div>
        <div className={styles.paradeHills} aria-hidden="true" />
        <div className={styles.paradeRoad}>
          <div className={styles.paradeLaneDash} aria-hidden="true" />
          {builtList.length === 0 ? (
            <div className={styles.paradeEmpty}>
              <button
                type="button"
                className={styles.primaryBtn}
                onClick={() => onSelectVehicle(0)}
              >
                <span className={styles.btnInlineIcon}><UiIcon name="play" /></span>
                <span>Ayo Rakit Mobil Pertama!</span>
              </button>
            </div>
          ) : (
            <div className={styles.paradeVehiclesWrap}>
              {builtList.map((v, i) => {
                const snap = savedVehicles[v.id]!;
                const dur = 11 + (i % 4) * 2.5;
                const laneTop = i % 2 === 0 ? 12 : 44;
                return (
                  <motion.button
                    key={v.id}
                    type="button"
                    className={styles.movingVehicleBtn}
                    style={{ top: `${laneTop}%` }}
                    initial={{ x: '-140%' }}
                    animate={
                      paused
                        ? { x: `${10 + (i % 4) * 24}%`, y: honkId === v.id ? -12 : 0 }
                        : {
                            x: ['-28%', '108%'],
                            y: honkId === v.id ? -14 : 0
                          }
                    }
                    transition={
                      paused
                        ? { duration: 0.35 }
                        : {
                            x: {
                              duration: dur,
                              repeat: Infinity,
                              ease: 'linear',
                              delay: -(i * 2.2) % dur
                            },
                            y: { type: 'spring', stiffness: 450, damping: 18 }
                          }
                    }
                    onClick={() => handleTapVehicle(v.id, v.name)}
                    aria-label={`Bunyikan klakson ${v.name}`}
                  >
                    <VehicleArt
                      vehicle={v}
                      paintColor={snap.paintColor}
                      wheelStyle={snap.wheelStyle}
                      stickers={snap.stickers}
                      spinningWheels={!paused}
                      lightsOn={nightMode}
                    />
                  </motion.button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Rak kartu koleksi buatan */}
      <div className={styles.garageGrid}>
        {VEHICLES.map((v, idx) => {
          const snap = savedVehicles[v.id];
          return (
            <button
              key={v.id}
              type="button"
              className={`${styles.garageCard} ${snap ? styles.garageCardDone : styles.garageCardEmpty}`}
              onClick={() => (snap ? handleTapVehicle(v.id, v.name) : onSelectVehicle(idx))}
              aria-label={snap ? `${v.name} buatanmu` : `Rakit ${v.name}`}
            >
              <div className={styles.garageCardArt}>
                <VehicleArt
                  vehicle={v}
                  paintColor={snap?.paintColor}
                  wheelStyle={snap?.wheelStyle}
                  stickers={snap?.stickers}
                  silhouetteOnly={!snap}
                />
              </div>
              <span className={styles.garageCardName}>{v.shortName}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
