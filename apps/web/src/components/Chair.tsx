/** Une chaise vide, vue de face. */
export function Chair({ size = '100%' }: { size?: number | string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      style={{ width: size, aspectRatio: 1, display: 'block' }}
      aria-hidden="true"
    >
      <path
        fill="#5166A3"
        d="M18 22q0-8 8-8h48q8 0 8 8v78H71V84H29v16H18zM29 26v14h42V26zM29 51v21h42V51z"
      />
    </svg>
  );
}
