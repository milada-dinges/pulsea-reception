import { useState } from 'react'
import { clients as initialClients, plans } from './data'
import './App.css'

export default function App() {
  const [ clients, setClients ] = useState(initialClients);
  const [ selectedId, setSelectedId ] = useState<number | null>(null);
  const selectedClient = clients.find((c) => c.id === selectedId)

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
            
        </div>)}
      </section>
    </>
  )
}