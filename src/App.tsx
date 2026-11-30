import { useState } from 'react'
import { clients as initialClients, plans } from './data'
import './App.css'

interface Membership {
  planId: number;
  endDate: string;
  visitsLeft: number | null;
}

interface Client{
  id: number;
  name: string;
  phone: string;
  membership: Membership | null;
  visits: string[];

}
export default function App() {
  const [ clients, setClients ] = useState<Client[]>(initialClients);
  const [ selectedId, setSelectedId ] = useState<number | null>(null);
  const selectedClient = clients.find((c) => c.id === selectedId);
  const planId = selectedClient?.membership?.planId;
  const plan = plans.find((p) => p.id === planId);
  const today = new Date().toLocaleDateString('en-CA');

  const getStatus = () => {
    const m = selectedClient?.membership;
    if(!m) return 'Нет абонемента';
    if(m.visitsLeft === 0) return 'Закончились занятия';
    if(m.endDate < today) return 'Истек срок абонемента';
    return 'Активен';
  }

  const markVisit = () => {
    setClients(clients.map((c) => {
      if(c.id !== selectedId || !c.membership) return c;
      const left = c.membership.visitsLeft;
      return {
        ...c,
        membership: {
          ...c.membership, 
          visitsLeft: left === null ? null : left - 1,
        }
      }
    }))
  }

  return (
    <>
      <section>
        <table>
          <thead>
            <tr>
              <th>Номер:</th>
              <th>Имя:</th>
            </tr>
          </thead>
          <tbody>
            {clients.map((c) => (
              <tr key={c.id} onClick={() => setSelectedId(c.id)}>
                <td>{c.phone}</td>
                <td>{c.name}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {selectedClient && 
        (<div className='card'>
            <table>
              <tbody>
                <tr>
                  <th>Номер:</th>
                  <td>{selectedClient.phone}</td>
                </tr>
                <tr>
                  <th>Имя:</th>
                  <td>{selectedClient.name}</td>
                </tr>
                <tr>
                  <th>План:</th>
                  <td>{plan?.title}</td>
                </tr>
                <tr>
                  <th>Дата окончания:</th>
                  <td>{selectedClient?.membership?.endDate}</td>
                </tr>
                <tr>
                  <th>Осталось занятий:</th>
                  <td>{selectedClient?.membership?.visitsLeft}</td>
                </tr>
                <tr>
                  <th>Статус:</th>
                  <td>{getStatus()}</td>
                </tr>
                <tr>
                  <td>
                      {getStatus() === 'Активен' 
                      ? 
                      (<button onClick={markVisit}>
                        Отметить занятие
                      </button>) 
                      : 
                      (<button onClick={}>
                        Продать абонемент
                      </button>)}
                  </td>
                </tr>
              </tbody>
            </table>
        </div>)}
      </section>
    </>
  )
}