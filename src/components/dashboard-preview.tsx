import {
  ArrowUpRight,
  CalendarDays,
  Check,
  Clock3,
  MoreHorizontal,
  Scissors,
  Sparkles,
  UsersRound,
} from "lucide-react";

const appointments = [
  { time: "09:30", name: "Marina Costa", service: "Corte + escova", initials: "MC" },
  { time: "10:45", name: "Ana Luiza", service: "Manicure em gel", initials: "AL" },
  {
    time: "13:00",
    name: "Beatriz Lima",
    service: "Design de sobrancelha",
    initials: "BL",
  },
];

export function DashboardPreview() {
  return (
    <div aria-label="Prévia do painel de agendamentos" className="dashboard-preview">
      <div className="preview-sidebar">
        <div className="preview-brand">
          <span className="preview-brand-mark">
            <CalendarDays aria-hidden="true" size={15} strokeWidth={2.2} />
          </span>
          <span>agendly</span>
        </div>
        <div className="preview-workspace">
          <span className="workspace-avatar">B</span>
          <span>
            <strong>Ateliê Bela</strong>
            <small>Plano profissional</small>
          </span>
          <MoreHorizontal aria-hidden="true" size={17} />
        </div>
        <div className="preview-menu">
          <span className="menu-item menu-item-active">
            <CalendarDays size={16} /> Agenda
          </span>
          <span className="menu-item">
            <UsersRound size={16} /> Clientes
          </span>
          <span className="menu-item">
            <Scissors size={16} /> Serviços
          </span>
        </div>
        <div className="preview-sidebar-note">
          <Sparkles size={16} />
          <span>Seu negócio, organizado.</span>
        </div>
      </div>
      <div className="preview-main">
        <div className="preview-topbar">
          <div>
            <span className="preview-date">EXEMPLO DE AGENDA</span>
            <h2>Sua agenda de hoje</h2>
          </div>
          <span aria-hidden="true" className="preview-more">
            <MoreHorizontal size={19} />
          </span>
        </div>
        <div className="preview-stats">
          <div className="preview-stat">
            <span>Agendamentos</span>
            <strong>
              08 <small>hoje</small>
            </strong>
          </div>
          <div className="preview-stat">
            <span>Faturamento previsto</span>
            <strong>R$ 640</strong>
          </div>
        </div>
        <div className="preview-appointments">
          <div className="appointments-heading">
            <strong>Próximos horários</strong>
            <span>
              Ver agenda <ArrowUpRight size={13} />
            </span>
          </div>
          {appointments.map((appointment, index) => (
            <div className="appointment-row" key={appointment.time}>
              <span className="appointment-time">
                <Clock3 size={13} /> {appointment.time}
              </span>
              <span className={`appointment-avatar avatar-${index + 1}`}>
                {appointment.initials}
              </span>
              <span className="appointment-info">
                <strong>{appointment.name}</strong>
                <small>{appointment.service}</small>
              </span>
              <span className="appointment-confirmed" title="Confirmado">
                <Check size={13} />
              </span>
            </div>
          ))}
        </div>
        <div className="preview-footer">Prévia ilustrativa do painel</div>
      </div>
    </div>
  );
}
