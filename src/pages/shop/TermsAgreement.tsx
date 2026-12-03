// src/Components/common/TermsAgreement.tsx
type Props = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  error?: string;
};

export const TermsAgreement = ({ checked, onChange, error }: Props) => {
  return (
    <div>
      <label className="agree">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
        />
        利用規約およびプライバシーポリシーに同意する
      </label>
      {error && <p className="field__error">{error}</p>}
    </div>
  );
};
