import { toast } from 'sonner'

export const notification = {
  success: (message: string, description?: string) => {
    toast.success(message, {
      description,
      duration: 2000,
      position: 'top-right',
      className: 'notification-success',
    })
  },

  error: (message: string, description?: string) => {
    toast.error(message, {
      description,
      duration: 2000,
      position: 'top-right',
      className: 'notification-error',
    })
  },

  info: (message: string, description?: string) => {
    toast.info(message, {
      description,
      duration: 2000,
      position: 'top-right',
      className: 'notification-info',
    })
  },

  loading: (message: string) => {
    return toast.loading(message, {
      position: 'top-right',
      className: 'notification-loading',
    })
  },

  dismiss: (toastId: string | number) => {
    toast.dismiss(toastId)
  },
}
