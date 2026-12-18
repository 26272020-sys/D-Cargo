import { addVehicleAction, deleteVehicleAction } from "../../../actions/carrier";
import { db } from "../../../lib/db";
import { requireCarrier } from "../../../lib/carrier";
import { vehicleTypeLabels } from "../../../lib/labels";

export default async function CarrierVehicles() {
  const { company } = await requireCarrier();
  if (!company) return <p>Компания не найдена.</p>;
  const vehicles = await db.vehicle.findMany({
    where: { companyId: company.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Транспорт</h1>

      <form action={addVehicleAction} className="card grid gap-3 sm:grid-cols-5 sm:items-end">
        <div>
          <label className="label">Тип</label>
          <select name="type" className="input">
            {Object.entries(vehicleTypeLabels).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Госномер</label>
          <input name="plateNumber" className="input" placeholder="123ABC02" />
        </div>
        <div>
          <label className="label">Грузоподъёмность, кг</label>
          <input name="capacityKg" type="number" min={1} required className="input" />
        </div>
        <div>
          <label className="label">Объём, м³</label>
          <input name="volumeM3" type="number" step="0.1" min={0} className="input" />
        </div>
        <button className="btn">Добавить</button>
      </form>

      <div className="card overflow-x-auto p-0">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
            <tr>
              <th className="p-3">Тип</th>
              <th className="p-3">Госномер</th>
              <th className="p-3">Грузоподъёмность</th>
              <th className="p-3">Объём</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody>
            {vehicles.length === 0 && (
              <tr><td colSpan={5} className="p-4 text-slate-500">Машин пока нет.</td></tr>
            )}
            {vehicles.map((v) => (
              <tr key={v.id} className="border-b border-slate-100">
                <td className="p-3">{vehicleTypeLabels[v.type]}</td>
                <td className="p-3">{v.plateNumber ?? "—"}</td>
                <td className="p-3">{v.capacityKg} кг</td>
                <td className="p-3">{v.volumeM3 ? `${v.volumeM3} м³` : "—"}</td>
                <td className="p-3 text-right">
                  <form action={deleteVehicleAction}>
                    <input type="hidden" name="id" value={v.id} />
                    <button className="text-red-600 hover:underline">Удалить</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
