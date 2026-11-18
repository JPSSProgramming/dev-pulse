//
// import { useEffect, useState } from 'react'
// import {
//     Container,
//     Typography,
//     CircularProgress,
//     List,
//     ListItem,
//     ListItemText,
//     Checkbox,
// } from '@mui/material'
//
// interface Task {
//     id: number
//     title: string
//     completed: boolean
// }
//
// function App() {
//     const [tasks, setTasks] = useState<Task[]>([])
//     const [loading, setLoading] = useState(true)
//     const [error, setError] = useState('')
//
//     useEffect(() => {
//         fetch('/api/tasks')
//             .then((response) => {
//                 if (!response.ok) {
//                     throw new Error('Failed to fetch tasks')
//                 }
//
//                 return response.json() as Promise<Task[]>
//             })
//             .then((data) => setTasks(data))
//             .catch(() => setError('Cannot load tasks'))
//             .finally(() => setLoading(false))
//     }, [])
//
//     return (
//         <Container sx={{ py: 6 }}>
//             <Typography variant="h4" gutterBottom>
//                 DevPulse — Daily Goals
//             </Typography>
//
//             {loading && <CircularProgress />}
//
//             {error && (
//                 <Typography color="error">
//                     {error}
//                 </Typography>
//             )}
//
//             <List>
//                 {tasks.map((task) => (
//                     <ListItem key={task.id}>
//                         <Checkbox checked={task.completed} disabled />
//                         <ListItemText primary={task.title} />
//                     </ListItem>
//                 ))}
//             </List>
//         </Container>
//     )
// }
//
// export default App
