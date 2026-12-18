// Русские названия для значений из базы (общий файл)
export const vehicleTypeLabels: Record<string, string> = {
  TENT: "Тент",
  REFRIGERATOR: "Рефрижератор",
  FLATBED: "Бортовой",
  VAN: "Фургон",
  TANKER: "Цистерна",
  CONTAINER: "Контейнеровоз",
  OTHER: "Другое",
};

export const orderStatusLabels: Record<string, string> = {
  OPEN: "Открыта",
  ASSIGNED: "Перевозчик выбран",
  IN_TRANSIT: "В пути",
  DELIVERED: "Доставлен",
  COMPLETED: "Завершён",
  CANCELLED: "Отменён",
};

export const offerStatusLabels: Record<string, string> = {
  PENDING: "Ждёт ответа",
  ACCEPTED: "Принято",
  REJECTED: "Отклонено",
  WITHDRAWN: "Отозвано",
};
