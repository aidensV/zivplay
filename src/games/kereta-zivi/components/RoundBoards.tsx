/* ZivPlay — Kereta Jelajah Zivi: 6 papan interaksi permainan ramah prabaca */
import React from 'react';
import { motion } from 'motion/react';
import { UiIcon } from '../../../shared/art/sharedArt';
import {
  CARGO_NAMES,
  PASSENGER_NAMES,
  SIGNAL_COLORS,
  TRACK_NAMES
} from '../logic/trainData';
import { tokensEqual } from '../logic/trainRules';
import type {
  CargoRoundData,
  CountRoundData,
  PassengerRoundData,
  PatternRoundData,
  RoundData,
  SignalRoundData,
  TrackRoundData
} from '../logic/types';
import { LocomotiveArt, SignalLampArt, TrackPieceArt } from '../art/TrainArt';
import { CargoArt, CountDotsArt, PassengerArt, PatternSymbolArt } from '../art/WorldIcons';
import styles from '../styles/keretaZivi.module.css';

interface RoundBoardProps {
  roundData: RoundData;
  roundStep: number;
  roundCompletedIds: string[];
  gentleMissStreak: number;
  shakingId: string | null;
  onCorrect: (stepId: string, voiceFeedback?: string) => void;
  onMiss: (choiceId: string) => void;
}

const TrackBoard: React.FC<
  Omit<RoundBoardProps, 'roundData'> & { data: TrackRoundData }
> = ({ data, roundStep, gentleMissStreak, shakingId, onCorrect, onMiss }) => {
  const activeIdx = Math.min(roundStep, data.slots.length - 1);
  const activeSlot = data.slots[activeIdx];
  const showHint = gentleMissStreak >= 2;

  return (
    <div className={`${styles.boardStack} ${styles.trackBoard}`}>
      <div className={styles.trackGrid} role="group" aria-label="Jalur rel yang disusun">
        {data.slots.map((slot, idx) => {
          const placed = idx < roundStep;
          const isCurrent = idx === activeIdx && roundStep < data.slots.length;
          return (
            <motion.div
              key={slot.slotIndex}
              className={`${styles.trackCell} ${isCurrent ? styles.activeGlow : ''} ${
                placed ? styles.cellDone : ''
              }`}
              animate={placed ? { scale: [1.08, 1] } : undefined}
              transition={{ duration: 0.25 }}
            >
              <TrackPieceArt piece={slot.expected} ghost={!placed} />
              {isCurrent && (
                <span className={styles.activeMarker} aria-hidden="true">
                  ?
                </span>
              )}
              {placed && (
                <span className={styles.doneCheck} aria-hidden="true">
                  <UiIcon name="check" />
                </span>
              )}
            </motion.div>
          );
        })}
      </div>

      {activeSlot && roundStep < data.slots.length && (
        <div className={`${styles.choiceTray} ${styles.trackChoices}`} role="group" aria-label="Pilihan potongan rel">
          {activeSlot.choices.map((piece, idx) => {
            const choiceKey = `track-choice-${activeSlot.slotIndex}-${idx}-${piece}`;
            const isCorrect = piece === activeSlot.expected;
            const hintGlow = showHint && isCorrect;
            const isShaking = shakingId === choiceKey;
            return (
              <motion.button
                key={choiceKey}
                type="button"
                className={`${styles.choiceTile} ${hintGlow ? styles.hintPulse : ''}`}
                aria-label={`Pasang ${TRACK_NAMES[piece]}`}
                onClick={() => {
                  if (isCorrect) {
                    onCorrect(`slot-${activeSlot.slotIndex}`);
                  } else {
                    onMiss(choiceKey);
                  }
                }}
                animate={isShaking ? { x: [0, -8, 8, -5, 5, 0] } : undefined}
                transition={{ duration: 0.34 }}
                whileTap={{ scale: 0.92 }}
              >
                <TrackPieceArt piece={piece} />
              </motion.button>
            );
          })}
        </div>
      )}
    </div>
  );
};

const PassengerBoard: React.FC<
  Omit<RoundBoardProps, 'roundData'> & { data: PassengerRoundData }
> = ({ data, roundCompletedIds, gentleMissStreak, shakingId, onCorrect, onMiss }) => {
  const showHint = gentleMissStreak >= 2;
  const remainingTargets = data.targets.filter((t) => !roundCompletedIds.includes(t.id));
  const nextTarget = remainingTargets[0];

  return (
    <div className={`${styles.boardStack} ${styles.passengerBoard}`}>
      {/* Baris tiket penumpang yang dicari */}
      <div className={styles.ticketStrip} role="region" aria-label="Tiket penumpang">
        <div className={styles.ticketLocomotive} aria-hidden="true">
          <LocomotiveArt puffing={remainingTargets.length === 0} />
        </div>
        <div className={styles.ticketSlots}>
          {data.targets.map((target) => {
            const found = roundCompletedIds.includes(target.id);
            const isNext = nextTarget?.id === target.id;
            return (
              <div
                key={target.id}
                className={`${styles.ticketPortrait} ${found ? styles.ticketFound : ''} ${
                  isNext ? styles.activeGlow : ''
                }`}
                aria-label={`${PASSENGER_NAMES[target.animal]}${found ? ' sudah naik' : ''}`}
              >
                <PassengerArt animal={target.animal} hatColor={target.hatColor} />
                {found && (
                  <span className={styles.doneCheckSm} aria-hidden="true">
                    <UiIcon name="check" />
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Kerumunan peron */}
      <div className={styles.crowdGrid} role="group" aria-label="Penumpang di peron">
        {data.crowd.map((person) => {
          const isFound = roundCompletedIds.includes(person.id);
          const isWanted = remainingTargets.some((t) => t.id === person.id);
          const hintGlow = showHint && nextTarget?.id === person.id;
          const isShaking = shakingId === person.id;

          return (
            <motion.button
              key={person.id}
              type="button"
              disabled={isFound}
              className={`${styles.crowdBtn} ${isFound ? styles.crowdPicked : ''} ${
                hintGlow ? styles.hintPulse : ''
              }`}
              aria-label={`Pilih ${PASSENGER_NAMES[person.animal]}`}
              onClick={() => {
                if (isFound) return;
                if (isWanted) {
                  onCorrect(person.id, `${PASSENGER_NAMES[person.animal]} naik!`);
                } else {
                  onMiss(person.id);
                }
              }}
              animate={isShaking ? { x: [0, -7, 7, -4, 4, 0] } : undefined}
              transition={{ duration: 0.32 }}
              whileTap={!isFound ? { scale: 0.9 } : undefined}
            >
              <PassengerArt animal={person.animal} hatColor={person.hatColor} />
              {isFound && (
                <span className={styles.doneCheckSm} aria-hidden="true">
                  <UiIcon name="check" />
                </span>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};

const CargoBoard: React.FC<
  Omit<RoundBoardProps, 'roundData'> & { data: CargoRoundData }
> = ({ data, roundStep, roundCompletedIds, gentleMissStreak, shakingId, onCorrect, onMiss }) => {
  const activeIdx = Math.min(roundStep, data.wagons.length - 1);
  const activeWagon = data.wagons[activeIdx];
  const showHint = gentleMissStreak >= 2;

  return (
    <div className={`${styles.boardStack} ${styles.cargoBoard}`}>
      {/* Deretan gerbong barang dengan siluet target */}
      <div className={styles.wagonRow} role="region" aria-label="Gerbong barang">
        {data.wagons.map((wagon, idx) => {
          const loaded = roundCompletedIds.includes(wagon.wagonId) || idx < roundStep;
          const isCurrent = idx === activeIdx && roundStep < data.wagons.length;
          return (
            <div
              key={wagon.wagonId}
              className={`${styles.wagonSlot} ${isCurrent ? styles.activeGlow : ''} ${
                loaded ? styles.cellDone : ''
              }`}
              style={{ borderColor: isCurrent ? SIGNAL_COLORS[wagon.color].hex : undefined }}
            >
              <div className={styles.wagonIcon}>
                <CargoArt item={wagon.item} color={wagon.color} silhouette={!loaded && !isCurrent} />
              </div>
              {isCurrent && (
                <span
                  className={styles.colorTag}
                  style={{ background: SIGNAL_COLORS[wagon.color].hex }}
                  aria-hidden="true"
                />
              )}
              {loaded && (
                <span className={styles.doneCheckSm} aria-hidden="true">
                  <UiIcon name="check" />
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Dermaga barang */}
      {activeWagon && roundStep < data.wagons.length && (
        <div className={styles.dockGrid} role="group" aria-label="Dermaga barang">
          {data.dock.map((entry) => {
            const used = data.wagons.some(
              (w, idx) =>
                (roundCompletedIds.includes(w.wagonId) || idx < roundStep) &&
                w.item === entry.item &&
                w.color === entry.color
            );
            const isMatch = entry.item === activeWagon.item && entry.color === activeWagon.color;
            const hintGlow = showHint && isMatch;
            const isShaking = shakingId === entry.dockId;
            return (
              <motion.button
                key={entry.dockId}
                type="button"
                disabled={used}
                className={`${styles.dockBtn} ${used ? styles.crowdPicked : ''} ${
                  hintGlow ? styles.hintPulse : ''
                }`}
                aria-label={`Muat ${CARGO_NAMES[entry.item]} ${SIGNAL_COLORS[entry.color].name}`}
                onClick={() => {
                  if (used) return;
                  if (isMatch) {
                    onCorrect(activeWagon.wagonId);
                  } else {
                    onMiss(entry.dockId);
                  }
                }}
                animate={isShaking ? { x: [0, -7, 7, -4, 4, 0] } : undefined}
                transition={{ duration: 0.32 }}
                whileTap={!used ? { scale: 0.9 } : undefined}
              >
                <CargoArt item={entry.item} color={entry.color} />
              </motion.button>
            );
          })}
        </div>
      )}
    </div>
  );
};

const PatternBoard: React.FC<
  Omit<RoundBoardProps, 'roundData'> & { data: PatternRoundData }
> = ({ data, roundStep, gentleMissStreak, shakingId, onCorrect, onMiss }) => {
  const activeIdx = Math.min(roundStep, data.targets.length - 1);
  const activeTarget = data.targets[activeIdx];
  const showHint = gentleMissStreak >= 2;

  return (
    <div className={`${styles.boardStack} ${styles.patternBoard}`}>
      <div className={styles.patternPromptRow}>
        {/* Pita pola contoh */}
        <div className={styles.patternStarterBox} aria-label={`Contoh pola ${data.patternLabel}`}>
          <div className={styles.patternRow}>
            {data.starter.map((tok, idx) => (
              <div key={`st-${idx}`} className={styles.patternCar}>
                <PatternSymbolArt symbol={tok.symbol} color={tok.color} />
              </div>
            ))}
          </div>
        </div>

        {/* Slot pola yang harus dilengkapi */}
        <div className={styles.patternTargetRow} role="region" aria-label="Gerbong pola untuk dilengkapi">
          {data.targets.map((tok, idx) => {
            const filled = idx < roundStep;
            const isCurrent = idx === activeIdx && roundStep < data.targets.length;
            return (
              <div
                key={`tg-${idx}`}
                className={`${styles.patternCar} ${filled ? styles.cellDone : styles.patternEmpty} ${
                  isCurrent ? styles.activeGlow : ''
                }`}
              >
                {filled ? (
                  <PatternSymbolArt symbol={tok.symbol} color={tok.color} />
                ) : (
                  <span className={styles.questionMark}>{isCurrent ? '?' : ''}</span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Pilihan simbol pola */}
      {activeTarget && roundStep < data.targets.length && (
        <div className={`${styles.choiceTray} ${styles.patternChoices}`} role="group" aria-label="Pilihan simbol pola">
          {data.choices.map((choice, idx) => {
            const key = `pat-ch-${idx}-${choice.symbol}-${choice.color}`;
            const isMatch = tokensEqual(choice, activeTarget);
            const hintGlow = showHint && isMatch;
            const isShaking = shakingId === key;
            return (
              <motion.button
                key={key}
                type="button"
                className={`${styles.choiceTile} ${hintGlow ? styles.hintPulse : ''}`}
                aria-label={`Pilih simbol ${choice.symbol} ${SIGNAL_COLORS[choice.color].name}`}
                onClick={() => {
                  if (isMatch) {
                    onCorrect(`pat-${activeIdx}`);
                  } else {
                    onMiss(key);
                  }
                }}
                animate={isShaking ? { x: [0, -8, 8, -5, 5, 0] } : undefined}
                transition={{ duration: 0.34 }}
                whileTap={{ scale: 0.92 }}
              >
                <PatternSymbolArt symbol={choice.symbol} color={choice.color} />
              </motion.button>
            );
          })}
        </div>
      )}
    </div>
  );
};

const CountBoard: React.FC<
  Omit<RoundBoardProps, 'roundData'> & { data: CountRoundData }
> = ({ data, roundStep, gentleMissStreak, shakingId, onCorrect, onMiss }) => {
  const activeIdx = Math.min(roundStep, data.cars.length - 1);
  const activeCar = data.cars[activeIdx];
  const showHint = gentleMissStreak >= 2;

  return (
    <div className={`${styles.boardStack} ${styles.countBoard}`}>
      {/* Deretan indikator gerbong hitung */}
      <div className={styles.wagonProgressRow} aria-hidden="true">
        {data.cars.map((car, idx) => (
          <span
            key={car.carId}
            className={`${styles.carPip} ${idx < roundStep ? styles.carPipDone : ''} ${
              idx === activeIdx && roundStep < data.cars.length ? styles.carPipActive : ''
            }`}
          />
        ))}
      </div>

      <div className={styles.splitRow}>
        {/* Gerbong aktif dengan benda yang bisa dihitung */}
        {activeCar && roundStep < data.cars.length && (
          <motion.div
            key={activeCar.carId}
            className={styles.countStageCard}
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 360, damping: 24 }}
            aria-label={`Gerbong dengan ${activeCar.count} simbol`}
          >
            <div className={styles.countItemsGrid}>
              {Array.from({ length: activeCar.count }, (_, idx) => (
                <div key={idx} className={styles.countItem}>
                  <PatternSymbolArt symbol={activeCar.symbol} color={activeCar.color} />
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Pilihan tiket titik (prabaca + angka kecil pendukung) */}
        {activeCar && roundStep < data.cars.length && (
          <div className={`${styles.choiceTray} ${styles.countChoices}`} role="group" aria-label="Pilihan tiket hitung">
            {data.ticketOptions.map((num) => {
              const key = `cnt-${activeCar.carId}-${num}`;
              const isMatch = num === activeCar.count;
              const hintGlow = showHint && isMatch;
              const isShaking = shakingId === key;
              return (
                <motion.button
                  key={key}
                  type="button"
                  className={`${styles.ticketChoiceBtn} ${hintGlow ? styles.hintPulse : ''}`}
                  aria-label={`Tiket jumlah ${num}`}
                  onClick={() => {
                    if (isMatch) {
                      onCorrect(activeCar.carId);
                    } else {
                      onMiss(key);
                    }
                  }}
                  animate={isShaking ? { x: [0, -8, 8, -5, 5, 0] } : undefined}
                  transition={{ duration: 0.34 }}
                  whileTap={{ scale: 0.92 }}
                >
                  <div className={styles.ticketDotsBox}>
                    <CountDotsArt count={num} color={SIGNAL_COLORS[activeCar.color].hex} />
                  </div>
                  <span className={styles.ticketNumBadge}>{num}</span>
                </motion.button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

const SignalBoard: React.FC<
  Omit<RoundBoardProps, 'roundData'> & { data: SignalRoundData }
> = ({ data, roundStep, gentleMissStreak, shakingId, onCorrect, onMiss }) => {
  const activeIdx = Math.min(roundStep, data.carts.length - 1);
  const activeCart = data.carts[activeIdx];
  const showHint = gentleMissStreak >= 2;

  return (
    <div className={`${styles.boardStack} ${styles.signalBoard}`}>
      {/* Antrean kereta kecil */}
      <div className={styles.wagonProgressRow} aria-hidden="true">
        {data.carts.map((cart, idx) => (
          <span
            key={cart.cartId}
            className={`${styles.carPip} ${idx < roundStep ? styles.carPipDone : ''} ${
              idx === activeIdx && roundStep < data.carts.length ? styles.carPipActive : ''
            }`}
          />
        ))}
      </div>

      <div className={styles.splitRow}>
        {/* Kereta kecil yang menunggu lampu sinyal */}
        {activeCart && roundStep < data.carts.length && (
          <motion.div
            key={activeCart.cartId}
            className={styles.signalCartCard}
            style={{ borderColor: SIGNAL_COLORS[activeCart.color].hex }}
            initial={{ x: -30, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
          >
            <div className={styles.signalCartLoco}>
              <LocomotiveArt
                accent={SIGNAL_COLORS[activeCart.color].hex}
                accentDark={SIGNAL_COLORS[activeCart.color].dark}
                puffing
              />
            </div>
            <div className={styles.signalCartBadge}>
              <PatternSymbolArt symbol={activeCart.symbol} color={activeCart.color} />
            </div>
          </motion.div>
        )}

        {/* Lampu sinyal gerbang */}
        {activeCart && roundStep < data.carts.length && (
          <div className={styles.signalGateRow} role="group" aria-label="Lampu sinyal jalur">
            {data.gates.map((gate) => {
              const key = `sig-${activeCart.cartId}-${gate.color}`;
              const isMatch = gate.color === activeCart.color;
              const hintGlow = showHint && isMatch;
              const isShaking = shakingId === key;
              return (
                <motion.button
                  key={key}
                  type="button"
                  className={`${styles.signalGateBtn} ${hintGlow ? styles.hintPulse : ''}`}
                  aria-label={`Sinyal warna ${SIGNAL_COLORS[gate.color].name}`}
                  onClick={() => {
                    if (isMatch) {
                      onCorrect(activeCart.cartId);
                    } else {
                      onMiss(key);
                    }
                  }}
                  animate={isShaking ? { x: [0, -8, 8, -5, 5, 0] } : undefined}
                  transition={{ duration: 0.34 }}
                  whileTap={{ scale: 0.92 }}
                >
                  <div className={styles.signalLampBox}>
                    <SignalLampArt color={gate.color} lit={hintGlow} />
                  </div>
                  <div className={styles.signalSymbolMini}>
                    <PatternSymbolArt symbol={gate.symbol} color={gate.color} />
                  </div>
                </motion.button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export const RoundBoard: React.FC<RoundBoardProps> = (props) => {
  switch (props.roundData.mode) {
    case 'track':
      return <TrackBoard {...props} data={props.roundData} />;
    case 'passenger':
      return <PassengerBoard {...props} data={props.roundData} />;
    case 'cargo':
      return <CargoBoard {...props} data={props.roundData} />;
    case 'pattern':
      return <PatternBoard {...props} data={props.roundData} />;
    case 'count':
      return <CountBoard {...props} data={props.roundData} />;
    case 'signal':
      return <SignalBoard {...props} data={props.roundData} />;
  }
};
