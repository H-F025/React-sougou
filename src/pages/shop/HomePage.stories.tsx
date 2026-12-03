import type { Meta, StoryObj } from '@storybook/react';
import { expect, userEvent, within } from 'storybook/test';
import { HomePage } from './HomePage';
import { withShopLogin, type ShopLoginParams } from '../../stories/shopDecorator';

import '../../index.css';

const meta: Meta<typeof HomePage> = {
  title: 'Pages/ShopHomePage',
  component: HomePage,
  parameters: {
    layout: 'fullscreen',
  },
  decorators: [withShopLogin('/shop')],
};

export default meta;
type Story = StoryObj<typeof HomePage>;

export const Default: Story = {};

export const Full: Story = {
  parameters: {
    shopLogin: { email: 'nocturne@example.com' } satisfies ShopLoginParams,
  },
};

export const NoSeats: Story = {
  parameters: {
    shopLogin: {
      email: 'yakitori@example.com',
      patch: { seatTypes: [], seatsUpdatedAt: null },
    } satisfies ShopLoginParams,
  },
};

export const Unpublished: Story = {
  parameters: {
    shopLogin: {
      email: 'yakitori@example.com',
      patch: { isPublished: false },
    } satisfies ShopLoginParams,
  },
};