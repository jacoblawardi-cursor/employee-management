import * as ImagePicker from 'expo-image-picker';
import React, { useState } from 'react';
import {
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { PixelQuestIcon, QuestIconPicker } from '../components/PixelArt';
import { useApp } from '../context/AppContext';
import { COLORS, FONT_PIXEL, FONT_TITLE } from '../theme';
import { DailyTask, QuestIconKey } from '../types';

interface Props {
  onOpenAddDailyTask: () => void;
}

export const DailyTasksScreen: React.FC<Props> = ({ onOpenAddDailyTask }) => {
  const {
    currentUser,
    users,
    tasks,
    completeTask,
    updateTaskIcon,
    deleteTask,
    reopenDailyTasks,
    requestHelp,
    dispatchHelp,
  } = useApp();

  const [filter, setFilter] = useState<'all' | 'mine' | 'open' | 'completed'>('all');
  const [editingIconTaskId, setEditingIconTaskId] = useState<string | null>(null);
  const [finishingTask, setFinishingTask] = useState<DailyTask | null>(null);
  const [proofUri, setProofUri] = useState<string | undefined>(undefined);
  const [proofNotes, setProofNotes] = useState('');

  if (!currentUser) return null;
  const isAdmin = currentUser.role === 'admin';

  const visibleTasks = tasks.filter((t) => {
    const canSee = isAdmin || t.assignedToId === 'all' || t.assignedToId === currentUser.id;
    if (!canSee) return false;
    if (filter === 'mine') return t.assignedToId === currentUser.id;
    if (filter === 'open') return t.status === 'open';
    if (filter === 'completed') return t.status === 'completed';
    return true;
  });

  const pickPhotoProof = async () => {
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.7,
      });
      if (!res.canceled && res.assets && res.assets[0]) {
        setProofUri(res.assets[0].uri);
      }
    } catch {
      // Ignore on environments without photo library
    }
  };

  const handleConfirmFinish = () => {
    if (!finishingTask) return;
    const tid = finishingTask.id;
    setFinishingTask(null);
    completeTask(tid, { proofUri, proofNotes: proofNotes.trim() || undefined });
    setProofUri(undefined);
    setProofNotes('');
  };

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>📜 Daily Tasks</Text>
            <Text style={styles.sub}>
              Complete tasks to unleash a 16-bit Chrono Trigger Slash & earn XP!
            </Text>
          </View>
        </View>

        {/* Admin Quick Action Row */}
        {isAdmin && (
          <View style={styles.adminBar}>
            <TouchableOpacity style={styles.addTaskBtn} onPress={onOpenAddDailyTask}>
              <Text style={styles.addTaskBtnText}>➕ Assign Daily Task</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.resetBtn} onPress={reopenDailyTasks}>
              <Text style={styles.resetBtnText}>🔄 Reset Daily</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Filter Pills */}
        <View style={styles.filterRow}>
          {(
            [
              { k: 'all', l: 'All' },
              { k: 'open', l: 'Open' },
              { k: 'completed', l: 'Done' },
              ...(!isAdmin ? [{ k: 'mine', l: 'Mine' }] : []),
            ] as { k: 'all' | 'mine' | 'open' | 'completed'; l: string }[]
          ).map((f) => (
            <TouchableOpacity
              key={f.k}
              style={[styles.filterPill, filter === f.k && styles.filterPillActive]}
              onPress={() => setFilter(f.k)}
            >
              <Text style={[styles.filterText, filter === f.k && styles.filterTextActive]}>
                {f.l}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {visibleTasks.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>No tasks match this filter yet.</Text>
          </View>
        ) : (
          visibleTasks.map((task) => {
            const isCompleted = task.status === 'completed';
            const iconKey: QuestIconKey =
              (task.icon as QuestIconKey) || (task.type === 'urgent' ? 'fire_orb' : 'scroll');
            const assignee =
              task.assignedToId === 'all'
                ? 'Open to All Heroes'
                : users.find((u) => u.id === task.assignedToId)?.displayName || 'Employee';
            const isEditingIcon = editingIconTaskId === task.id;

            return (
              <View
                key={task.id}
                style={[
                  styles.card,
                  task.type === 'urgent' && styles.cardUrgent,
                  isCompleted && styles.cardCompleted,
                ]}
              >
                <View style={styles.cardTop}>
                  <TouchableOpacity
                    disabled={!isAdmin}
                    onPress={() =>
                      setEditingIconTaskId(isEditingIcon ? null : task.id)
                    }
                    activeOpacity={isAdmin ? 0.7 : 1}
                    style={styles.iconWrap}
                  >
                    <PixelQuestIcon iconKey={iconKey} size={50} />
                    {isCompleted && (
                      <View style={styles.doneTick}>
                        <Text style={styles.doneTickText}>✓</Text>
                      </View>
                    )}
                  </TouchableOpacity>

                  <View style={{ flex: 1 }}>
                    <View style={styles.tagRow}>
                      <View
                        style={[
                          styles.typeTag,
                          task.type === 'urgent' && styles.typeTagUrgent,
                        ]}
                      >
                        <Text style={styles.typeTagText}>
                          {task.type === 'urgent' ? '⚡ URGENT' : '📜 DAILY'}
                        </Text>
                      </View>
                      {task.isRecurring && (
                        <View style={styles.recTag}>
                          <Text style={styles.recTagText}>🔄 Recurring</Text>
                        </View>
                      )}
                    </View>

                    <Text style={styles.cardTitle}>{task.title}</Text>
                    <Text style={styles.cardMeta}>
                      {task.category} • 🎯 {assignee}
                    </Text>
                  </View>

                  <View style={styles.rewardBox}>
                    <Text style={styles.rewardXp}>+{task.rewardXp} XP</Text>
                    {task.rewardDiamonds > 0 && (
                      <Text style={styles.rewardGem}>+{task.rewardDiamonds} 💎</Text>
                    )}
                  </View>
                </View>

                <Text style={styles.cardDesc}>{task.description}</Text>

                {/* Admin Inline 16-Bit Icon Drawer */}
                {isAdmin && (
                  <View style={styles.adminIconBar}>
                    <TouchableOpacity
                      onPress={() => setEditingIconTaskId(isEditingIcon ? null : task.id)}
                    >
                      <Text style={styles.adminIconToggle}>
                        🎨 {isEditingIcon ? 'Hide 16-Bit Icon Picker ▲' : 'Change 16-Bit Icon (Admin) ▼'}
                      </Text>
                    </TouchableOpacity>
                    {isEditingIcon && (
                      <View style={{ marginTop: 8 }}>
                        <QuestIconPicker
                          value={task.icon}
                          compact
                          onChange={(nextIcon) => {
                            updateTaskIcon(task.id, nextIcon);
                            setEditingIconTaskId(null);
                          }}
                        />
                      </View>
                    )}
                  </View>
                )}

                {/* SOS Banner */}
                {task.helpStatus === 'requested' && (
                  <View style={styles.sosBanner}>
                    <Text style={styles.sosText}>
                      🚨 SOS HELP REQUESTED by {task.helpRequestedBy || 'Hero'}
                    </Text>
                    {isAdmin && (
                      <TouchableOpacity
                        style={styles.dispatchBtn}
                        onPress={() => dispatchHelp(task.id, 'Boss reinforcements dispatched!')}
                      >
                        <Text style={styles.dispatchBtnText}>🛡️ Dispatch Help</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                )}
                {task.helpStatus === 'dispatched' && (
                  <View style={styles.dispatchedBanner}>
                    <Text style={styles.dispatchedText}>
                      🛡️ HELP DISPATCHED: {task.helpNotes}
                    </Text>
                  </View>
                )}

                {/* Completed Proof */}
                {isCompleted && (
                  <View style={styles.completedBox}>
                    {task.proofUri && (
                      <Image source={{ uri: task.proofUri }} style={styles.proofThumb} />
                    )}
                    <View style={{ flex: 1 }}>
                      <Text style={styles.completedTag}>
                        ✅ COMPLETED BY {task.completedByName?.toUpperCase() || 'HERO'}
                      </Text>
                      {task.proofNotes ? (
                        <Text style={styles.proofNotesText}>"{task.proofNotes}"</Text>
                      ) : null}
                    </View>
                  </View>
                )}

                {/* Action Footer */}
                <View style={styles.cardActions}>
                  {!isCompleted && (
                    <>
                      <TouchableOpacity
                        style={styles.finishBtn}
                        onPress={() => {
                          setProofUri(undefined);
                          setProofNotes('');
                          setFinishingTask(task);
                        }}
                        activeOpacity={0.85}
                      >
                        <Text style={styles.finishBtnText}>⚔️ Finish & Slash Quest</Text>
                      </TouchableOpacity>
                      {task.helpStatus !== 'requested' && (
                        <TouchableOpacity
                          style={styles.helpBtn}
                          onPress={() => requestHelp(task.id)}
                        >
                          <Text style={styles.helpBtnText}>🆘 Help</Text>
                        </TouchableOpacity>
                      )}
                    </>
                  )}
                  {isAdmin && (
                    <TouchableOpacity
                      style={styles.delBtn}
                      onPress={() => deleteTask(task.id)}
                    >
                      <Text style={styles.delBtnText}>🗑️</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Finish Job + Optional Photo Proof Modal */}
      <Modal
        visible={Boolean(finishingTask)}
        transparent
        animationType="fade"
        onRequestClose={() => setFinishingTask(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalKicker}>⚔️ COMPLETE QUEST & UNLEASH SLASH</Text>
            <Text style={styles.modalTitle}>{finishingTask?.title}</Text>

            <TouchableOpacity style={styles.photoBtn} onPress={pickPhotoProof}>
              <Text style={styles.photoBtnText}>
                {proofUri ? '📷 Change Photo Proof' : '📷 Attach Photo Proof (Optional)'}
              </Text>
            </TouchableOpacity>

            {proofUri && <Image source={{ uri: proofUri }} style={styles.modalPreview} />}

            <Text style={styles.modalLabel}>Completion Remarks (Optional)</Text>
            <TextInput
              style={styles.modalInput}
              value={proofNotes}
              onChangeText={setProofNotes}
              placeholder="e.g. Verified morning checklist and closed tickets"
              placeholderTextColor="#64748b"
              multiline
            />

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setFinishingTask(null)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalConfirmBtn} onPress={handleConfirmFinish}>
                <Text style={styles.modalConfirmText}>⚔️ Slash & Claim XP!</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  content: {
    padding: 16,
    paddingBottom: 36,
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontFamily: FONT_TITLE,
    fontSize: 22,
    color: COLORS.gold,
    fontWeight: '800',
  },
  sub: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  adminBar: {
    flexDirection: 'row',
    gap: 10,
  },
  addTaskBtn: {
    flex: 1.5,
    backgroundColor: '#b47d12',
    borderWidth: 2,
    borderColor: COLORS.gold,
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
  },
  addTaskBtnText: {
    fontFamily: FONT_PIXEL,
    fontSize: 10,
    color: '#ffffff',
    fontWeight: '700',
  },
  resetBtn: {
    flex: 1,
    backgroundColor: '#162447',
    borderWidth: 1.5,
    borderColor: COLORS.cyan,
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
  },
  resetBtnText: {
    fontFamily: FONT_PIXEL,
    fontSize: 9,
    color: '#e0f2fe',
    fontWeight: '700',
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  filterPill: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  filterPillActive: {
    borderColor: COLORS.gold,
    backgroundColor: 'rgba(255, 215, 0, 0.16)',
  },
  filterText: {
    fontFamily: FONT_PIXEL,
    fontSize: 9,
    color: COLORS.textMuted,
    fontWeight: '700',
  },
  filterTextActive: {
    color: COLORS.gold,
  },
  emptyBox: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: COLORS.border,
    padding: 28,
    alignItems: 'center',
  },
  emptyText: {
    color: COLORS.textMuted,
    fontSize: 13,
  },
  card: {
    backgroundColor: COLORS.parchment,
    borderWidth: 2.5,
    borderColor: COLORS.parchmentBorder,
    borderRadius: 12,
    padding: 14,
    gap: 10,
  },
  cardUrgent: {
    borderColor: COLORS.crimson,
  },
  cardCompleted: {
    opacity: 0.92,
    borderColor: COLORS.emerald,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  iconWrap: {
    position: 'relative',
  },
  doneTick: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 20,
    height: 20,
    borderRadius: 5,
    backgroundColor: COLORS.emerald,
    borderWidth: 2,
    borderColor: '#0b132b',
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneTickText: {
    color: '#0b132b',
    fontSize: 12,
    fontWeight: '900',
  },
  tagRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 4,
    flexWrap: 'wrap',
  },
  typeTag: {
    backgroundColor: '#1e3a8a',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  typeTagUrgent: {
    backgroundColor: '#991b1b',
  },
  typeTagText: {
    fontFamily: FONT_PIXEL,
    fontSize: 7,
    color: '#ffffff',
    fontWeight: '700',
  },
  recTag: {
    backgroundColor: '#14532d',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  recTagText: {
    fontFamily: FONT_PIXEL,
    fontSize: 7,
    color: '#86efac',
    fontWeight: '700',
  },
  cardTitle: {
    fontFamily: FONT_TITLE,
    fontSize: 16,
    color: COLORS.parchmentInk,
    fontWeight: '800',
  },
  cardMeta: {
    fontSize: 11,
    color: '#5c4220',
    marginTop: 2,
  },
  rewardBox: {
    backgroundColor: '#1b1408',
    borderWidth: 1.5,
    borderColor: COLORS.gold,
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  rewardXp: {
    fontFamily: FONT_PIXEL,
    fontSize: 9,
    color: COLORS.gold,
    fontWeight: '700',
  },
  rewardGem: {
    fontFamily: FONT_PIXEL,
    fontSize: 8,
    color: COLORS.cyanBright,
    marginTop: 2,
  },
  cardDesc: {
    fontSize: 13,
    color: '#3a2810',
    lineHeight: 19,
  },
  adminIconBar: {
    backgroundColor: '#0e1424',
    borderWidth: 1,
    borderColor: COLORS.goldMid,
    borderRadius: 8,
    padding: 8,
  },
  adminIconToggle: {
    fontFamily: FONT_PIXEL,
    fontSize: 9,
    color: COLORS.gold,
    fontWeight: '700',
  },
  sosBanner: {
    backgroundColor: '#fee2e2',
    borderWidth: 1.5,
    borderColor: COLORS.crimson,
    borderRadius: 8,
    padding: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  sosText: {
    color: '#7f1d1d',
    fontSize: 11,
    fontWeight: '700',
    flex: 1,
  },
  dispatchBtn: {
    backgroundColor: '#15803d',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
  },
  dispatchBtnText: {
    color: '#fff',
    fontFamily: FONT_PIXEL,
    fontSize: 8,
    fontWeight: '700',
  },
  dispatchedBanner: {
    backgroundColor: '#dcfce7',
    borderWidth: 1.5,
    borderColor: '#16a34a',
    borderRadius: 8,
    padding: 8,
  },
  dispatchedText: {
    color: '#14532d',
    fontSize: 11,
    fontWeight: '700',
  },
  completedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(22, 163, 74, 0.14)',
    borderWidth: 1,
    borderColor: '#16a34a',
    borderRadius: 8,
    padding: 8,
  },
  proofThumb: {
    width: 48,
    height: 48,
    borderRadius: 6,
  },
  completedTag: {
    fontFamily: FONT_PIXEL,
    fontSize: 8,
    color: '#14532d',
    fontWeight: '700',
  },
  proofNotesText: {
    fontSize: 11,
    color: '#1e3a28',
    fontStyle: 'italic',
    marginTop: 2,
  },
  cardActions: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  finishBtn: {
    flex: 1,
    backgroundColor: '#15803d',
    borderWidth: 2,
    borderColor: '#4ade80',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  finishBtnText: {
    fontFamily: FONT_PIXEL,
    fontSize: 10,
    color: '#ffffff',
    fontWeight: '700',
  },
  helpBtn: {
    backgroundColor: '#1e3a8a',
    borderWidth: 1.5,
    borderColor: '#60a5fa',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  helpBtnText: {
    fontFamily: FONT_PIXEL,
    fontSize: 9,
    color: '#e0f2fe',
    fontWeight: '700',
  },
  delBtn: {
    backgroundColor: '#7f1d1d',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  delBtnText: {
    fontSize: 13,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 7, 18, 0.86)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: COLORS.surface,
    borderWidth: 2.5,
    borderColor: COLORS.gold,
    borderRadius: 14,
    padding: 18,
  },
  modalKicker: {
    fontFamily: FONT_PIXEL,
    fontSize: 9,
    color: COLORS.gold,
  },
  modalTitle: {
    fontFamily: FONT_TITLE,
    fontSize: 18,
    color: COLORS.text,
    fontWeight: '700',
    marginTop: 4,
    marginBottom: 14,
  },
  photoBtn: {
    backgroundColor: '#162447',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: COLORS.cyan,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 10,
  },
  photoBtnText: {
    fontFamily: FONT_PIXEL,
    fontSize: 10,
    color: COLORS.cyanBright,
    fontWeight: '700',
  },
  modalPreview: {
    width: '100%',
    height: 140,
    borderRadius: 8,
    marginBottom: 10,
  },
  modalLabel: {
    fontFamily: FONT_PIXEL,
    fontSize: 9,
    color: '#cbd5e1',
    marginBottom: 6,
  },
  modalInput: {
    backgroundColor: '#090e1c',
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 10,
    color: COLORS.text,
    minHeight: 64,
    textAlignVertical: 'top',
  },
  modalFooter: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  modalCancelBtn: {
    flex: 1,
    backgroundColor: '#1e293b',
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
  },
  modalCancelText: {
    fontFamily: FONT_PIXEL,
    fontSize: 10,
    color: '#cbd5e1',
    fontWeight: '700',
  },
  modalConfirmBtn: {
    flex: 1.6,
    backgroundColor: '#15803d',
    borderWidth: 2,
    borderColor: '#4ade80',
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
  },
  modalConfirmText: {
    fontFamily: FONT_PIXEL,
    fontSize: 10,
    color: '#ffffff',
    fontWeight: '700',
  },
});
