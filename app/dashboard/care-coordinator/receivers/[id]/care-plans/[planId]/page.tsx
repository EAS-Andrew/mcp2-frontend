'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
    getCarePlanById,
    updateCarePlan,
    activateCarePlan,
    createCarePlanTask,
    updateCarePlanTask,
    deleteCarePlanTask,
    approveCarePlanChange,
    denyCarePlanChange
} from '@/lib/api';
import FormModal from '@/components/FormModal';
import Link from 'next/link';

interface CarePlanTask {
    id: string;
    title: string;
    description?: string;
    frequency?: string;
    duration?: string;
    isActive: boolean;
    createdAt: string;
}

interface CarePlanChange {
    id: string;
    changeType: string;
    description: string;
    status: string;
    requestedAt: string;
    requestedBy: string;
}

interface CarePlan {
    id: string;
    title: string;
    status: string;
    version: number;
    isActive: boolean;
    createdAt: string;
    activatedAt?: string;
    tasks: CarePlanTask[];
    changes?: CarePlanChange[];
    careRecipient: {
        id: string;
        firstName: string;
        lastName: string;
    };
}

export default function CarePlanDetailPage() {
    const params = useParams();
    const router = useRouter();
    const [carePlan, setCarePlan] = useState<CarePlan | null>(null);
    const [loading, setLoading] = useState(true);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showTaskModal, setShowTaskModal] = useState(false);
    const [editingTask, setEditingTask] = useState<CarePlanTask | null>(null);

    const [formData, setFormData] = useState({
        title: ''
    });

    const [taskData, setTaskData] = useState({
        title: '',
        description: '',
        frequency: '',
        duration: ''
    });

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        loadCarePlan();
    }, [params.planId]);

    const loadCarePlan = async () => {
        try {
            setLoading(true);
            const response = await getCarePlanById(params.planId as string);
            if (response.success) {
                setCarePlan(response.data);
                setFormData({ title: response.data.title });
            }
        } catch (error) {
            console.error('Error loading care plan:', error);
            setError('Failed to load care plan');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdatePlan = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        try {
            const response = await updateCarePlan(params.planId as string, formData);
            if (response.success) {
                setSuccess('Care plan updated successfully');
                setShowEditModal(false);
                await loadCarePlan();
            } else {
                setError(response.error || 'Failed to update care plan');
            }
        } catch {
            setError('Failed to update care plan');
        }
    };

    const handleActivatePlan = async () => {
        if (!carePlan) return;
        if (!confirm(`Are you sure you want to activate "${carePlan.title}"? This will make it available for booking.`)) return;

        try {
            const response = await activateCarePlan(params.planId as string);
            if (response.success) {
                setSuccess('Care plan activated successfully');
                await loadCarePlan();
            } else {
                setError(response.error || 'Failed to activate care plan');
            }
        } catch {
            setError('Failed to activate care plan');
        }
    };

    const handleCreateTask = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        try {
            const response = await createCarePlanTask({
                carePlanId: params.planId as string,
                ...taskData
            });
            if (response.success) {
                setSuccess('Task created successfully');
                setShowTaskModal(false);
                setTaskData({ title: '', description: '', frequency: '', duration: '' });
                await loadCarePlan();
            } else {
                setError(response.error || 'Failed to create task');
            }
        } catch {
            setError('Failed to create task');
        }
    };

    const handleUpdateTask = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingTask) return;

        setError('');
        setSuccess('');

        try {
            const response = await updateCarePlanTask(editingTask.id, taskData);
            if (response.success) {
                setSuccess('Task updated successfully');
                setShowTaskModal(false);
                setEditingTask(null);
                setTaskData({ title: '', description: '', frequency: '', duration: '' });
                await loadCarePlan();
            } else {
                setError(response.error || 'Failed to update task');
            }
        } catch {
            setError('Failed to update task');
        }
    };

    const handleDeleteTask = async (taskId: string) => {
        if (!confirm('Are you sure you want to delete this task?')) return;

        try {
            const response = await deleteCarePlanTask(taskId);
            if (response.success) {
                setSuccess('Task deleted successfully');
                await loadCarePlan();
            } else {
                setError(response.error || 'Failed to delete task');
            }
        } catch {
            setError('Failed to delete task');
        }
    };

    const openEditTask = (task: CarePlanTask) => {
        setEditingTask(task);
        setTaskData({
            title: task.title,
            description: task.description || '',
            frequency: task.frequency || '',
            duration: task.duration || ''
        });
        setShowTaskModal(true);
    };

    const closeTaskModal = () => {
        setShowTaskModal(false);
        setEditingTask(null);
        setTaskData({ title: '', description: '', frequency: '', duration: '' });
    };

    const handleApproveChange = async (changeId: string) => {
        setError('');
        setSuccess('');

        try {
            const response = await approveCarePlanChange(changeId);
            if (response.success) {
                setSuccess('Change approved successfully');
                await loadCarePlan();
            } else {
                setError(response.error || 'Failed to approve change');
            }
        } catch {
            setError('Failed to approve change');
        }
    };

    const handleDenyChange = async (changeId: string) => {
        if (!confirm('Are you sure you want to deny this change request?')) return;

        setError('');
        setSuccess('');

        try {
            const response = await denyCarePlanChange(changeId);
            if (response.success) {
                setSuccess('Change denied');
                await loadCarePlan();
            } else {
                setError(response.error || 'Failed to deny change');
            }
        } catch {
            setError('Failed to deny change');
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    if (!carePlan) {
        return (
            <div className="text-center py-12">
                <p className="text-gray-600">Care plan not found</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link
                        href={`/dashboard/care-coordinator/receivers/${params.id}`}
                        className="text-gray-600 hover:text-gray-900"
                    >
                        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                    </Link>
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">{carePlan.title}</h2>
                        <p className="text-gray-600 mt-1">
                            Care plan for {carePlan.careRecipient.firstName} {carePlan.careRecipient.lastName}
                        </p>
                    </div>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setShowEditModal(true)}
                        className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 py-3 rounded-lg font-medium transition"
                    >
                        Edit Plan
                    </button>
                    {!carePlan.isActive && (
                        <button
                            onClick={handleActivatePlan}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-medium transition"
                        >
                            Activate Plan
                        </button>
                    )}
                </div>
            </div>

            {/* Messages */}
            {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <p className="text-sm text-red-700">{error}</p>
                </div>
            )}

            {success && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <p className="text-sm text-green-700">{success}</p>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Plan Info */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Plan Status */}
                    <div className="bg-white border border-gray-300 rounded-lg p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Plan Status</h3>
                        <div className="flex items-start gap-3">
                            <div className="flex-shrink-0 h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center">
                                <svg className="h-6 w-6 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    {carePlan.isActive ? (
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                    ) : (
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    )}
                                </svg>
                            </div>
                            <div className="flex-1">
                                <p className="font-medium text-gray-900">
                                    {carePlan.isActive ? 'Plan Active' : 'Plan Draft'}
                                </p>
                                <p className="text-sm text-gray-600 mt-1">
                                    {carePlan.isActive
                                        ? `Activated on ${new Date(carePlan.activatedAt!).toLocaleDateString()}`
                                        : 'This plan is in draft mode and not available for booking'
                                    }
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Pending Changes */}
                    {carePlan.changes && carePlan.changes.filter(c => c.status === 'PENDING').length > 0 && (
                        <div className="bg-gray-50 border border-gray-300 rounded-lg p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">
                                Pending Changes ({carePlan.changes.filter(c => c.status === 'PENDING').length})
                            </h3>
                            <div className="space-y-3">
                                {carePlan.changes.filter(c => c.status === 'PENDING').map((change) => (
                                    <div key={change.id} className="bg-white border border-gray-300 rounded-lg p-4">
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="px-2.5 py-0.5 text-xs rounded-full bg-gray-100 text-gray-800">
                                                        {change.changeType.replace('_', ' ')}
                                                    </span>
                                                </div>
                                                <p className="text-sm text-gray-900 mb-1">{change.description}</p>
                                                <p className="text-xs text-gray-500">
                                                    Requested {new Date(change.requestedAt).toLocaleString()}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => handleApproveChange(change.id)}
                                                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition"
                                                >
                                                    Approve
                                                </button>
                                                <button
                                                    onClick={() => handleDenyChange(change.id)}
                                                    className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-medium transition"
                                                >
                                                    Deny
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Tasks */}
                    <div className="bg-white border border-gray-300 rounded-lg p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-gray-900">
                                Tasks ({carePlan.tasks?.length || 0})
                            </h3>
                            <button
                                onClick={() => setShowTaskModal(true)}
                                className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-medium transition"
                            >
                                + Add Task
                            </button>
                        </div>

                        {!carePlan.tasks || carePlan.tasks.length === 0 ? (
                            <div className="text-center py-8">
                                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                                </svg>
                                <h3 className="mt-4 text-sm font-medium text-gray-900">No tasks</h3>
                                <p className="mt-1 text-sm text-gray-500">
                                    Add tasks to define specific care requirements
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {carePlan.tasks.map((task) => (
                                    <div key={task.id} className="p-4 bg-gray-50 rounded-lg">
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <h4 className="font-medium text-gray-900">{task.title}</h4>
                                                    {!task.isActive && (
                                                        <span className="px-2.5 py-0.5 text-xs bg-gray-100 text-gray-800 rounded-full">
                                                            Inactive
                                                        </span>
                                                    )}
                                                </div>
                                                {task.description && (
                                                    <p className="text-sm text-gray-600 mb-2">{task.description}</p>
                                                )}
                                                <div className="flex items-center gap-4 text-xs text-gray-500">
                                                    {task.frequency && (
                                                        <span>Frequency: {task.frequency}</span>
                                                    )}
                                                    {task.duration && (
                                                        <span>Duration: {task.duration}</span>
                                                    )}
                                                    <span>Created {new Date(task.createdAt).toLocaleDateString()}</span>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => openEditTask(task)}
                                                    className="p-2 text-gray-400 hover:text-gray-600"
                                                >
                                                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                    </svg>
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteTask(task.id)}
                                                    className="p-2 text-gray-400 hover:text-red-600"
                                                >
                                                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                    </svg>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Column - Plan Details */}
                <div className="space-y-6">
                    <div className="bg-white border border-gray-300 rounded-lg p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Plan Details</h3>
                        <div className="space-y-3">
                            <div>
                                <span className="text-sm font-medium text-gray-500">Status</span>
                                <p className="text-sm text-gray-900">{carePlan.status}</p>
                            </div>
                            <div>
                                <span className="text-sm font-medium text-gray-500">Version</span>
                                <p className="text-sm text-gray-900">v{carePlan.version}</p>
                            </div>
                            <div>
                                <span className="text-sm font-medium text-gray-500">Created</span>
                                <p className="text-sm text-gray-900">{new Date(carePlan.createdAt).toLocaleDateString()}</p>
                            </div>
                            {carePlan.activatedAt && (
                                <div>
                                    <span className="text-sm font-medium text-gray-500">Activated</span>
                                    <p className="text-sm text-gray-900">{new Date(carePlan.activatedAt).toLocaleDateString()}</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Edit Plan Modal */}
            <FormModal
                isOpen={showEditModal}
                onClose={() => setShowEditModal(false)}
                title="Edit Care Plan"
                onSubmit={handleUpdatePlan}
                submitLabel="Update Plan"
            >
                <div>
                    <label className="block text-sm font-medium text-gray-900 mb-1">
                        Care Plan Title *
                    </label>
                    <input
                        type="text"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        placeholder="e.g., Personal Care Plan"
                        required
                    />
                </div>
            </FormModal>

            {/* Task Modal */}
            <FormModal
                isOpen={showTaskModal}
                onClose={closeTaskModal}
                title={editingTask ? "Edit Task" : "Add Task"}
                onSubmit={editingTask ? handleUpdateTask : handleCreateTask}
                submitLabel={editingTask ? "Update Task" : "Add Task"}
                size="lg"
            >
                <div>
                    <label className="block text-sm font-medium text-gray-900 mb-1">
                        Task Title *
                    </label>
                    <input
                        type="text"
                        value={taskData.title}
                        onChange={(e) => setTaskData({ ...taskData, title: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        placeholder="e.g., Morning Personal Care"
                        required
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-900 mb-1">
                        Description
                    </label>
                    <textarea
                        value={taskData.description}
                        onChange={(e) => setTaskData({ ...taskData, description: e.target.value })}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        placeholder="Describe what this task involves..."
                    />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-900 mb-1">
                            Frequency
                        </label>
                        <select
                            value={taskData.frequency}
                            onChange={(e) => setTaskData({ ...taskData, frequency: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        >
                            <option value="">Select frequency...</option>
                            <option value="daily">Daily</option>
                            <option value="weekly">Weekly</option>
                            <option value="bi-weekly">Bi-weekly</option>
                            <option value="monthly">Monthly</option>
                            <option value="as_needed">As Needed</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-900 mb-1">
                            Duration
                        </label>
                        <select
                            value={taskData.duration}
                            onChange={(e) => setTaskData({ ...taskData, duration: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        >
                            <option value="">Select duration...</option>
                            <option value="15_minutes">15 minutes</option>
                            <option value="30_minutes">30 minutes</option>
                            <option value="1_hour">1 hour</option>
                            <option value="2_hours">2 hours</option>
                            <option value="4_hours">4 hours</option>
                            <option value="8_hours">8 hours</option>
                        </select>
                    </div>
                </div>
            </FormModal>
        </div>
    );
}
