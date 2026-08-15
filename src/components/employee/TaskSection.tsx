import React, { useState, useEffect } from 'react';
import client from '../../api/client';

const TaskSection: React.FC = () => {
    const [tasks, setTasks] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [submission, setSubmission] = useState<{ [key: string]: string }>({});

    useEffect(() => {
        fetchTasks();
    }, []);

    const fetchTasks = async () => {
        try {
            const response = await client.get('/tasks');
            setTasks(response.data);
        } catch (error) {
            console.error('Error fetching tasks', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (taskId: string) => {
        try {
            await client.post(`/tasks/${taskId}/submit`, { content: submission[taskId] });
            fetchTasks();
            alert('Task submitted successfully');
        } catch (error: any) {
            alert(error.response?.data?.message || 'Error submitting task');
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div className="space-y-6">
            <h3 className="text-xl font-bold mb-4">My Tasks</h3>
            <div className="grid grid-cols-1 gap-4">
                {tasks.map((task: any) => (
                    <div key={task.id} className="bg-white p-6 rounded shadow border-l-4 border-blue-500">
                        <div className="flex justify-between items-start">
                            <div>
                                <h4 className="text-lg font-bold text-gray-800">{task.title}</h4>
                                <p className="text-gray-600 mt-1">{task.description}</p>
                                <p className="text-sm text-gray-500 mt-2">Due: {new Date(task.dueDate).toLocaleDateString()}</p>
                            </div>
                            <span className={`px-2 py-1 text-xs font-semibold rounded-full 
                ${task.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                                    task.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'}`}>
                                {task.status}
                            </span>
                        </div>

                        {task.status === 'PENDING' && (
                            <div className="mt-4">
                                <textarea
                                    className="w-full p-2 border rounded mb-2"
                                    placeholder="Enter your submission details..."
                                    value={submission[task.id] || ''}
                                    onChange={(e) => setSubmission({ ...submission, [task.id]: e.target.value })}
                                />
                                <button
                                    onClick={() => handleSubmit(task.id)}
                                    className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                                >
                                    Submit Task
                                </button>
                            </div>
                        )}
                    </div>
                ))}
                {tasks.length === 0 && <p className="text-gray-500">No tasks assigned.</p>}
            </div>
        </div>
    );
};

export default TaskSection;
