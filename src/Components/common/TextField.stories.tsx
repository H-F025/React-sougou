import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { TextField } from './TextField';

/** 共通のテキスト入力欄（TextField） */
const meta = preview.meta({
  title: 'Atoms/TextField',
  component: TextField,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    type: {
      control: 'select',
      options: ['text', 'email', 'password', 'tel', 'url'],
    },
    size: {
      control: 'select',
      options: ['md', 'sm'],
    },
  },
  decorators: [
    (Story) => (
      <div style={{ width: 300 }}>
        <Story />
      </div>
    ),
  ],
});

/** メールアドレス入力欄 */
export const Email = meta.story({
  args: {
    label: 'メールアドレス',
    type: 'email',
    placeholder: 'shop@example.com',
    autoComplete: 'email',
    value: '',
    onChange: () => {},
  },
  render: (args) => {
    const [value, setValue] = useState(args.value);
    return <TextField {...args} value={value} onChange={setValue} />;
  },
});

/** パスワード入力欄（目のアイコンで表示切替可能） */
export const Password = meta.story({
  args: {
    label: 'パスワード',
    type: 'password',
    autoComplete: 'current-password',
    value: 'password123',
    onChange: () => {},
  },
  render: (args) => {
    const [value, setValue] = useState(args.value);
    return <TextField {...args} value={value} onChange={setValue} />;
  },
});

/** バリデーションエラー表示時 */
export const WithError = meta.story({
  args: {
    label: 'メールアドレス',
    type: 'email',
    value: 'invalid-email',
    error: '正しいメールアドレスの形式で入力してください',
    onChange: () => {},
  },
  render: (args) => {
    const [value, setValue] = useState(args.value);
    return <TextField {...args} value={value} onChange={setValue} />;
  },
});
