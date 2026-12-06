import type { Meta, StoryObj } from '@storybook/nextjs';
import { StatusCard } from './status-card';

const meta: Meta<typeof StatusCard> = {
  title: 'Design System/StatusCard',
  component: StatusCard,
  tags: ['autodocs'],
  argTypes: {
    state: {
      control: 'select',
      options: ['normal', 'loading', 'empty', 'error'],
    },
    progressPercent: {
      control: { type: 'range', min: 0, max: 100, step: 5 },
    },
  },
};

export default meta;
type Story = StoryObj<typeof StatusCard>;

export const Normal: Story = {
  args: {
    state: 'normal',
    title: 'Kiến trúc Hệ thống Phân tán',
    badgeText: 'Đang học • Chương 4/6',
    description:
      'Bạn đang học đúng tiến độ. Hoàn thành bài giảng kế tiếp để mở khóa bài kiểm tra cuối chương.',
    progressPercent: 68,
    actionLabel: 'Tiếp tục học',
  },
};

export const Loading: Story = {
  args: {
    state: 'loading',
    title: 'Đang đồng bộ tiến độ học tập...',
  },
};

export const Empty: Story = {
  args: {
    state: 'empty',
    title: 'Chưa có khóa học đang theo dõi',
    description: 'Bạn chưa đăng ký khóa học nào. Khám phá danh mục khóa học để bắt đầu hành trình.',
    actionLabel: 'Khám phá khóa học',
  },
};

export const Error: Story = {
  args: {
    state: 'error',
    title: 'Không thể tải dữ liệu khóa học',
    description:
      'Kết nối đến máy chủ bị gián đoạn (HTTP 503). Vui lòng kiểm tra mạng và thử tải lại.',
    actionLabel: 'Thử lại',
  },
};
