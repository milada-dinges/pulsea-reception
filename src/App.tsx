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
  const [ selectedPlanId, setSelectedPlanId ] = useState<number | null>(null);

  const [ search, setSearch ] = useState('');
  const onlyDigits = (s: string) => s.replace(/\D/g, '')
  const filteredClients = clients.filter((c) => 
    c.name.toLocaleLowerCase().includes(search.toLocaleLowerCase()) ||
    onlyDigits(c.phone).includes(onlyDigits(search))
  );

  const today = new Date().toLocaleDateString('en-CA');

  const getStatus = () => {
    const m = selectedClient?.membership;
    if(!m) return 'Нет абонемента';
    if(m.visitsLeft === 0) return 'Занятия закончились';
    if(m.endDate < today) return 'Истёк';
    return 'Активен';
  }
  const isPlanActive = getStatus() === 'Активен';

  const markVisit = () => {
    setClients(clients.map((c) => {
      if(c.id !== selectedId || !c.membership) return c;
      const left = c.membership.visitsLeft;
      return {
        ...c,
        membership: {
          ...c.membership, 
          visitsLeft: left === null ? null : left - 1,
        },
        visits: [...c.visits, today]
      }
    }))
  }

  const sellMembership = () => {
    const plan = plans.find((p) => p.id === selectedPlanId);
    if(!plan) return;
    
    const end = new Date();
    end.setDate(end.getDate() + plan.days);
    const endDate = end.toLocaleDateString('en-CA');

    setClients(clients.map((c) => {
      if(c.id !== selectedId) return c;
      return {
        ...c,
        membership: {
          planId: plan.id,
          endDate: endDate,
          visitsLeft: plan.visits,
        }
      }
    }))

    setSelectedPlanId(null);
  }
  
  return (
    <>
      <section>
        <input type="text" placeholder='Поиск по номеру или имени'
        value={search} onChange={(e) => setSearch(e.target.value)}/>

        <table>
          <thead>
            <tr>
              <th>Номер:</th>
              <th>Имя:</th>
            </tr>
          </thead>
          <tbody>
            {filteredClients.map((c) => (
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
                    <td>{selectedClient?.membership?.visitsLeft === null 
                      ? 
                      ('Безлимит')
                      : 
                      selectedClient?.membership?.visitsLeft}
                    </td>
                  </tr>
                  <tr>
                    <th>Статус:</th>
                    <td>{getStatus()}</td>
                  </tr>
                  <tr>
                    <td>
                      <div>
                        <button disabled={!isPlanActive} onClick={markVisit}>
                          Отметить посещение
                        </button>
                        {!isPlanActive && <span>Нет активного абонимента</span>}
                      </div>

                      {!isPlanActive &&
                        (<>
                          <ul>
                            {plans.map((p) => (
                              <li key={p.id}>
                                <label htmlFor="">
                                  <input type="radio" checked={selectedPlanId === p.id} 
                                  onChange={() => setSelectedPlanId(p.id)}/>
                                  {p.title}
                                </label>
                              </li>
                            ))}
                          </ul>
                          <button disabled={selectedPlanId === null} onClick={sellMembership}>
                            Продать абонемент
                          </button>
                        </>)
                      }
                    </td>
                  </tr>
                </tbody>
              </table>
              
              <h3>История посещений:</h3>
              <ul>
                {[...selectedClient.visits].reverse().map((d) => (
                  <li key={d}>
                    {d}
                  </li>
                ))}
              </ul>
          </div>)
        }
          
      </section>
    </>
  )
}