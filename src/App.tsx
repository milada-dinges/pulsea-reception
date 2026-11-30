import { useState, useEffect } from 'react'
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
  const [ clients, setClients ] = useState<Client[]>(() => {
    const saved = localStorage.getItem('clients');
    return saved ? JSON.parse(saved) : initialClients;
  });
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

  const formatDate = (iso: string) => iso.split('-').reverse().join('.');

  const today = new Date().toLocaleDateString('en-CA');

  useEffect(() => {
    localStorage.setItem('clients', JSON.stringify(clients));
  }, [clients])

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
      <section className='clients'>
        <input className='clients__search' type="text" placeholder='Поиск по номеру или имени'
        value={search} onChange={(e) => setSearch(e.target.value)}/>

        <table className='clients__table table'>
          <thead>
            <tr>
              <th>Номер:</th>
              <th>Имя:</th>
            </tr>
          </thead>
          <tbody>
            {filteredClients.length === 0 && 
              (<tr>
                <td colSpan={2}>Ничего не найдено</td>
              </tr>)
            }
            {filteredClients.length > 0 && filteredClients.map((c) => (
              <tr key={c.id} onClick={() => setSelectedId(c.id)}>
                <td>{c.phone}</td>
                <td>{c.name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {selectedClient && 
        (<div className='card'>
          <button onClick={() => setSelectedId(null)}>Закрыть</button>

            <table className='table'>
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
                  <td>{selectedClient.membership && formatDate(selectedClient?.membership?.endDate)}</td>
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
              </tbody>
            </table>

            <div className='card__mark-btn'>
              <button disabled={!isPlanActive} onClick={markVisit}>
                Отметить посещение
              </button>
              {!isPlanActive && <span>Нет активного абонемента</span>}
            </div>

            {!isPlanActive &&
              (<>
                <ul className='card__plans'>
                  {plans.map((p) => (
                    <li className='card__plan' key={p.id}>
                      <label>
                        <input type="radio" name='plan' checked={selectedPlanId === p.id} 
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
            
            <div className='card__history'>
              <h3>История посещений:</h3>
              {[...selectedClient.visits].length === 0 
              ? 
              (
                <div>Не было посещений</div>
              )
              : 
              (
                <ul>
                  {[...selectedClient.visits].reverse().map((d) => (
                    <li key={d}>
                      {formatDate(d)}
                    </li>
                  ))}
                </ul>
              )}
            </div>
        </div>)
      }
    </>
  )
}