/* ZivPlay — Dapur Zivi: Buku Resep Tersimpan menampilkan hasil hiasan anak */
import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { UiIcon, ZiviArt } from '../../../shared/art/sharedArt';
import { RECIPES } from '../logic/kitchenData';
import type { KitchenProgressState, RecipeDef } from '../logic/types';
import { DishArt } from './DishArt';
import { KitchenIcon } from './KitchenIcons';
import styles from '../styles/dapurZivi.module.css';

interface RecipeBookViewProps {
  progress: KitchenProgressState;
  onCookRecipe: (recipeIndex: number) => void;
  onBack: () => void;
}

export const RecipeBookView: React.FC<RecipeBookViewProps> = ({
  progress,
  onCookRecipe,
  onBack
}) => {
  const [previewRecipe, setPreviewRecipe] = useState<RecipeDef | null>(null);
  const savedCount = Object.keys(progress.savedDishes).length;

  return (
    <section className={styles.bookSection} aria-label="Buku Resep Zivi">
      <div className={styles.bookHeader}>
        <div className={styles.bookTitleRow}>
          <span className={styles.bookHeaderIcon}>
            <KitchenIcon name="book" />
          </span>
          <div>
            <h2 className={styles.bookTitle}>Buku Resep Zivi</h2>
            <p className={styles.bookSub}>{savedCount} dari {RECIPES.length} sajian tersimpan</p>
          </div>
        </div>
        <button
          id="btn-book-back"
          type="button"
          className={styles.secondaryBtn}
          onClick={onBack}
        >
          <span>Kembali</span>
        </button>
      </div>

      <div className={styles.bookGrid}>
        {RECIPES.map((recipe, idx) => {
          const saved = progress.savedDishes[recipe.id];
          return (
            <motion.button
              key={recipe.id}
              id={`book-card-${recipe.id}`}
              type="button"
              className={`${styles.bookCard} ${saved ? styles.bookCardSaved : styles.bookCardEmpty}`}
              style={{
                borderColor: saved ? recipe.accentDark : undefined
              }}
              onClick={() => {
                if (saved) {
                  setPreviewRecipe(recipe);
                } else {
                  onCookRecipe(idx);
                }
              }}
              whileHover={{ y: -3, scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              aria-label={saved ? `Lihat ${recipe.name} yang sudah dihias` : `Masak ${recipe.name}`}
            >
              <div className={styles.bookPlateWrap}>
                {saved ? (
                  <DishArt
                    recipe={recipe}
                    doneness={1}
                    decorations={saved.decorations}
                    sparkle
                  />
                ) : (
                  <div className={styles.bookSilhouette}>
                    <DishArt recipe={recipe} doneness={0.2} />
                    <span className={styles.bookLockBadge}>
                      <KitchenIcon name="sparkle" />
                    </span>
                  </div>
                )}
              </div>
              <div className={styles.bookCardMeta}>
                <span className={styles.bookCardOrder}>#{recipe.order}</span>
                <span className={styles.bookCardName}>{recipe.shortName}</span>
                {saved ? (
                  <span className={styles.bookSavedTag}>
                    <span className={styles.tinyIcon}><UiIcon name="star" /></span>
                    <span>{saved.decorations.length} hiasan</span>
                  </span>
                ) : (
                  <span className={styles.bookTodoTag}>Ayo masak</span>
                )}
              </div>
            </motion.button>
          );
        })}
      </div>

      <AnimatePresence>
        {previewRecipe && progress.savedDishes[previewRecipe.id] && (
          <motion.div
            className={styles.modalBackdrop}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewRecipe(null)}
          >
            <motion.div
              className={styles.bookModal}
              initial={{ scale: 0.88, y: 18 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 14 }}
              transition={{ type: 'spring', stiffness: 380, damping: 26 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-label={`Hasil hiasan ${previewRecipe.name}`}
            >
              <div className={styles.modalZivi}>
                <ZiviArt mood="celebrate" />
              </div>
              <h3 className={styles.modalTitle}>{previewRecipe.name}</h3>
              <p className={styles.modalCaption}>
                Kreasimu dengan {progress.savedDishes[previewRecipe.id]!.decorations.length} hiasan!
              </p>
              <div className={styles.modalPlate}>
                <DishArt
                  recipe={previewRecipe}
                  doneness={1}
                  decorations={progress.savedDishes[previewRecipe.id]!.decorations}
                  sparkle
                />
              </div>
              <div className={styles.modalActions}>
                <button
                  id="btn-book-recook"
                  type="button"
                  className={styles.primaryBtn}
                  onClick={() => {
                    const idx = RECIPES.findIndex((r) => r.id === previewRecipe.id);
                    setPreviewRecipe(null);
                    onCookRecipe(idx >= 0 ? idx : 0);
                  }}
                >
                  <span className={styles.btnInlineIcon}><UiIcon name="again" /></span>
                  <span>Masak Lagi</span>
                </button>
                <button
                  id="btn-book-close-modal"
                  type="button"
                  className={styles.secondaryBtn}
                  onClick={() => setPreviewRecipe(null)}
                >
                  <span>Tutup</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
