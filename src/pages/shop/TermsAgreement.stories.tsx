import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { TermsAgreement } from '../../pages/shop/TermsAgreement';
import '../pages/shopPage/RegistrationPage.css';

const meta: Meta<typeof TermsAgreement> = {
  title: 'Common/TermsAgreement',
  component: TermsAgreement,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof TermsAgreement>;

// 1. 初期状態（未チェック）
export const Default: Story = {
  args: {
    checked: false,
  },
};

// 2. チェック済み状態
export const Checked: Story = {
  args: {
    checked: true,
  },
};

// 3. バリデーションエラー表示状態
export const WithError: Story = {
  args: {
    checked: false,
    error: '利用規約およびプライバシーポリシーへの同意が必要です',
  },
};

// 4. 実際にブラウザ上でクリックして動作確認できるストーリー
export const Interactive: Story = {
  render: () => {
    const [checked, setChecked] = useState(false);
    return <TermsAgreement checked={checked} onChange={setChecked} />;
  },
};
