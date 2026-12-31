/* ZivPlay — Kereta Jelajah Zivi: peta rute 12 stasiun interaktif */
import React from 'react';
import { motion } from 'motion/react';
import { ZIV_INK } from '../../../shared/art/sharedArt';
import { ROUNDS_PER_STATION, STATIONS } from '../logic/trainData';
import { isStationUnlocked } from '../logic/trainRules';
import type { TrainProgressState } from '../logic/types';
import { LocomotiveArt, StationStampArt } from './TrainArt';
import styles from '../styles/keretaZivi.module.css';

interface RouteMapProps {
  progress: TrainProgressState;
  onSelectStation: (stationIndex: number) => void;
}

export const RouteMap: React.FC<RouteMapProps> = ({ progress, onSelectStation }) => {
  return (
    <div className={styles.mapBoard} role="region" aria-label="Peta perjalanan 12 stasiun">
      <div className={styles.mapGrid}>
        {STATIONS.map((station, idx) => {
          const isCompleted = progress.completedStations.includes(station.id);
          const isCurrent = idx === progress.stationIndex && !progress.completedOnce;
          const unlocked = isStationUnlocked(progress, idx);
          const completedInStation = progress.completedRounds.filter((key) =>
            key.startsWith(`${station.id}:`)
          ).length;

          return (
            <motion.button
              key={station.id}
              id={`map-station-${station.id}`}
              type="button"
              disabled={!unlocked}
              className={`${styles.mapNode} ${isCompleted ? styles.mapNodeDone : ''} ${
                isCurrent ? styles.mapNodeCurrent : ''
              } ${!unlocked ? styles.mapNodeLocked : ''}`}
              aria-label={`Stasiun ${idx + 1}: ${station.name}${
                isCompleted ? ' (selesai)' : isCurrent ? ' (aktif)' : unlocked ? '' : ' (terkunci)'
              }`}
              onClick={() => onSelectStation(idx)}
              whileHover={unlocked ? { y: -3, scale: 1.03 } : undefined}
              whileTap={unlocked ? { y: 2, scale: 0.96 } : undefined}
            >
              <span className={styles.mapNodeNum}>{idx + 1}</span>
              <span className={styles.mapNodeStamp}>
                <StationStampArt
                  stationId={station.id}
                  color={station.badgeColor}
                  locked={!unlocked}
                />
              </span>
              {isCurrent && (
                <span className={styles.mapTrainPin} aria-hidden="true">
                  <LocomotiveArt accent={station.accent} accentDark={station.accentDark} puffing />
                </span>
              )}
              <span className={styles.mapNodeLabel}>{station.shortName}</span>
              <span className={styles.mapRoundDots} aria-hidden="true">
                {Array.from({ length: ROUNDS_PER_STATION }, (_, r) => (
                  <span
                    key={r}
                    className={`${styles.mapMiniDot} ${
                      r < completedInStation || isCompleted ? styles.mapMiniDotOn : ''
                    }`}
                  />
                ))}
              </span>
              {/* konektor rel dekoratif */}
              {idx < STATIONS.length - 1 && (
                <span
                  className={styles.mapConnector}
                  style={{ borderColor: isCompleted ? '#28A68F' : ZIV_INK }}
                  aria-hidden="true"
                />
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};
