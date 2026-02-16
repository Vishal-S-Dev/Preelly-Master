import React, {
    forwardRef,
    useCallback,
    useImperativeHandle,
    useRef,
    useState,
    useEffect,
} from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Image,
    ActivityIndicator,
    Alert,
    Platform,
} from 'react-native';
import {
    BottomSheetModal,
    BottomSheetFlatList,
    BottomSheetTextInput,
    BottomSheetBackdrop,
    BottomSheetFooter,
} from '@gorhom/bottom-sheet';
import { runOnJS } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Feather';
import { interactionService } from '../../services/api';
import { getMediaUrl, formatTimeAgo } from '../../utils/helpers';
import { useSelector } from 'react-redux';
import { selectIsAuthenticated, selectUser } from '../../store/slices/authSlice';


const COMMENT_ROW_MIN_HEIGHT = 72;
const REPLY_ROW_MIN_HEIGHT = 64;

function CommentRow({
    item,
    isReply,
    onLike,
    onReply,
}) {
    const user = item?.user || {};
    const name = user?.name ?? 'User';
    const avatar = user?.avatar;
    const text = item?.text ?? '';
    const createdAt = item?.createdAt;
    const likeCount = item?.likeCount ?? 0;
    const liked = item?.liked ?? false;

    return (
        <View style={[styles.commentRow, isReply && styles.commentRowReply]}>
            <Image
                source={{
                    uri: avatar ? getMediaUrl(avatar) : 'https://via.placeholder.com/40',
                }}
                style={[styles.avatar, isReply && styles.avatarReply]}
            />
            <View style={styles.commentBody}>
                <View style={styles.commentHeader}>
                    <Text style={styles.username} numberOfLines={1}>{name}</Text>
                    {createdAt ? (
                        <Text style={styles.timeAgo}>{formatTimeAgo(createdAt)}</Text>
                    ) : null}
                </View>
                <Text style={styles.commentText}>{text}</Text>
                <View style={styles.actionsRow}>
                    <TouchableOpacity
                        onPress={() => onLike(item)}
                        style={styles.actionBtn}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                        <Icon
                            name="heart"
                            size={14}
                            color={liked ? '#ef4444' : '#aaa'}
                        />
                        <Text style={styles.likeCount}>{likeCount > 0 ? likeCount : ''}</Text>
                    </TouchableOpacity>
                    {!isReply && (
                        <TouchableOpacity
                            onPress={() => onReply(item)}
                            style={styles.actionBtn}
                            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        >
                            <Text style={styles.replyBtnText}>Reply</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </View>
        </View>
    );
}

const CommentsBottomSheetComponent = forwardRef(function CommentsBottomSheet(
    { productId, onCommentCountChange, onSyncCommentCount, socket },
    ref
) {
    const bottomSheetRef = useRef(null);
    const insets = useSafeAreaInsets();
    const sheetOpenRef = useRef(false);

    const [comments, setComments] = useState([]);
    const [loadingComments, setLoadingComments] = useState(false);
    const [newCommentText, setNewCommentText] = useState('');
    const [replyingTo, setReplyingTo] = useState(null);
    const [posting, setPosting] = useState(false);

    const isAuthenticated = useSelector(selectIsAuthenticated);
    const currentUser = useSelector(selectUser);
    const currentUserId = currentUser?._id;

    const fetchComments = useCallback(async () => {
        if (!productId) return;
        setLoadingComments(true);
        try {
            const res = await interactionService.getComments(productId);
            const list = res?.data?.comments ?? res?.data ?? [];
            setComments(Array.isArray(list) ? list : []);
        } catch {
            setComments([]);
        } finally {
            setLoadingComments(false);
        }
    }, [productId]);

    const syncCount = useCallback(() => {
        if (onSyncCommentCount) onSyncCommentCount();
    }, [onSyncCommentCount]);

    const handleNewComment = useCallback(
        (comment) => {
            setComments((prev) => {
                const existing = prev.find((c) => c._id === comment._id);
                if (existing) {
                    return prev.map((c) => (c._id === comment._id ? { ...comment, replies: c.replies ?? comment.replies ?? [] } : c));
                }
                return [{ ...comment, replies: comment.replies ?? [] }, ...prev];
            });
            syncCount();
            if (onCommentCountChange) onCommentCountChange((c) => (c ?? 0) + 1);
        },
        [syncCount, onCommentCountChange]
    );

    const handleNewReply = useCallback(
        ({ commentId, reply }) => {
            setComments((prev) =>
                prev.map((c) => {
                    if (c._id !== commentId) return c;
                    const replies = c.replies || [];
                    const existing = replies.find((r) => r._id === reply._id);
                    const nextReplies = existing
                        ? replies.map((r) => (r._id === reply._id ? reply : r))
                        : [...replies, reply];
                    return { ...c, replies: nextReplies };
                })
            );
            syncCount();
            if (onCommentCountChange) onCommentCountChange((c) => (c ?? 0) + 1);
        },
        [syncCount, onCommentCountChange]
    );

    const handleCommentLikeUpdated = useCallback(
        ({ commentId, likeCount, likedUserIds }) => {
            const liked = currentUserId && Array.isArray(likedUserIds) && likedUserIds.includes(currentUserId);
            setComments((prev) =>
                prev.map((c) => {
                    if (c._id === commentId) return { ...c, likeCount, liked };
                    return {
                        ...c,
                        replies: (c.replies || []).map((r) =>
                            r._id === commentId ? { ...r, likeCount, liked } : r
                        ),
                    };
                })
            );
        },
        [currentUserId]
    );

    useImperativeHandle(
        ref,
        () => ({
            present: () => {
                bottomSheetRef.current?.present();
                setTimeout(() => runOnJS(fetchComments)(), 100);
            },
            dismiss: () => bottomSheetRef.current?.dismiss(),
        }),
        [fetchComments]
    );

    const cleanupSocket = useCallback(() => {
        if (socket && sheetOpenRef.current) {
            sheetOpenRef.current = false;
            socket.off('newComment', handleNewComment);
            socket.off('newReply', handleNewReply);
            socket.off('commentLikeUpdated', handleCommentLikeUpdated);
            socket.emit('leaveProductRoom', productId);
        }
    }, [socket, productId, handleNewComment, handleNewReply, handleCommentLikeUpdated]);

    const handleSheetChange = useCallback(
        (index) => {
            if (index >= 0) {
                runOnJS(fetchComments)();
                if (socket && !sheetOpenRef.current) {
                    sheetOpenRef.current = true;
                    socket.emit('joinProductRoom', productId);
                    socket.on('newComment', handleNewComment);
                    socket.on('newReply', handleNewReply);
                    socket.on('commentLikeUpdated', handleCommentLikeUpdated);
                }
            } else {
                cleanupSocket();
            }
        },
        [fetchComments, socket, productId, handleNewComment, handleNewReply, handleCommentLikeUpdated, cleanupSocket]
    );

    useEffect(() => {
        return () => cleanupSocket();
    }, [cleanupSocket]);

    const handleLikeComment = useCallback(
        async (comment) => {
            if (!isAuthenticated) {
                Alert.alert('Login Required', 'Please login to like comments');
                return;
            }
            const prevLiked = comment.liked;
            const prevCount = comment.likeCount ?? 0;
            setComments((prev) =>
                prev.map((c) => {
                    if (c._id === comment._id) {
                        return {
                            ...c,
                            liked: !prevLiked,
                            likeCount: prevLiked ? prevCount - 1 : prevCount + 1,
                        };
                    }
                    const replies = (c.replies || []).map((r) =>
                        r._id === comment._id
                            ? {
                                  ...r,
                                  liked: !prevLiked,
                                  likeCount: prevLiked ? (r.likeCount ?? 0) - 1 : (r.likeCount ?? 0) + 1,
                              }
                            : r
                    );
                    return { ...c, replies };
                })
            );
            try {
                await interactionService.likeComment(comment._id);
                if (socket) socket.emit('likeComment', { commentId: comment._id });
                runOnJS(syncCount)();
            } catch {
                setComments((prev) =>
                    prev.map((c) => {
                        if (c._id === comment._id)
                            return { ...c, liked: prevLiked, likeCount: prevCount };
                        const replies = (c.replies || []).map((r) =>
                            r._id === comment._id ? { ...r, liked: prevLiked, likeCount: prevCount } : r
                        );
                        return { ...c, replies };
                    })
                );
            }
        },
        [isAuthenticated, syncCount, socket]
    );

    const handleReplyPress = useCallback((comment) => {
        setReplyingTo(comment);
    }, []);

    const exitReplyMode = useCallback(() => {
        setReplyingTo(null);
    }, []);

    const handleSend = useCallback(async () => {
        const text = (newCommentText || '').trim();
        if (!text) return;
        if (!isAuthenticated) {
            Alert.alert('Login Required', 'Please login to comment');
            return;
        }

        const parentId = replyingTo?._id;
        const username = replyingTo?.user?.name ?? replyingTo?.user?.username ?? 'User';

        if (parentId) {
            const optimisticReply = {
                _id: `temp-reply-${Date.now()}`,
                text,
                createdAt: new Date().toISOString(),
                user: currentUser
                    ? { _id: currentUser._id, name: currentUser.name || currentUser.username, avatar: currentUser.avatar }
                    : { _id: '', name: 'You', avatar: null },
                likeCount: 0,
                liked: false,
                replies: [],
            };
            setComments((prev) =>
                prev.map((c) =>
                    c._id === parentId
                        ? { ...c, replies: [...(c.replies || []), optimisticReply] }
                        : c
                )
            );
            setNewCommentText('');
            setReplyingTo(null);
            if (onCommentCountChange) onCommentCountChange((c) => (c ?? 0) + 1);
            setPosting(true);
            try {
                const res = await interactionService.replyToComment(parentId, text);
                const newReply = res?.data?.comment ?? res?.data ?? optimisticReply;
                setComments((prev) =>
                    prev.map((c) =>
                        c._id === parentId
                            ? {
                                  ...c,
                                  replies: (c.replies || []).map((r) =>
                                      r._id === optimisticReply._id ? newReply : r
                                  ),
                              }
                            : c
                    )
                );
                if (socket) socket.emit('addReply', { commentId: parentId, text, reply: newReply });
                runOnJS(syncCount)();
            } catch {
                setComments((prev) =>
                    prev.map((c) =>
                        c._id === parentId
                            ? { ...c, replies: (c.replies || []).filter((r) => r._id !== optimisticReply._id) }
                            : c
                    )
                );
                if (onCommentCountChange) onCommentCountChange((c) => Math.max(0, (c ?? 0) - 1));
                Alert.alert('Error', 'Failed to post reply');
            } finally {
                setPosting(false);
            }
        } else {
            const optimisticComment = {
                _id: `temp-${Date.now()}`,
                text,
                createdAt: new Date().toISOString(),
                user: currentUser
                    ? { _id: currentUser._id, name: currentUser.name || currentUser.username, avatar: currentUser.avatar }
                    : { _id: '', name: 'You', avatar: null },
                likeCount: 0,
                liked: false,
                replies: [],
            };
            setComments((prev) => [optimisticComment, ...prev]);
            setNewCommentText('');
            if (onCommentCountChange) onCommentCountChange((c) => (c ?? 0) + 1);
            setPosting(true);
            try {
                const res = await interactionService.addComment(productId, text);
                const newComment = res?.data?.comment ?? res?.data ?? optimisticComment;
                setComments((prev) =>
                    prev.map((c) => (c._id === optimisticComment._id ? newComment : c))
                );
                if (socket) socket.emit('addComment', { productId, text, comment: newComment });
                runOnJS(syncCount)();
            } catch {
                setComments((prev) => prev.filter((c) => c._id !== optimisticComment._id));
                if (onCommentCountChange) onCommentCountChange((c) => Math.max(0, (c ?? 0) - 1));
                Alert.alert('Error', 'Failed to post comment');
            } finally {
                setPosting(false);
            }
        }
    }, [
        newCommentText,
        isAuthenticated,
        productId,
        replyingTo,
        currentUser,
        onCommentCountChange,
        syncCount,
        socket,
    ]);

    const flattenedItems = comments.flatMap((c) => [
        { ...c, isReply: false },
        ...(c.replies || []).map((r) => ({ ...r, isReply: true, parentId: c._id })),
    ]);

    const renderItem = useCallback(
        ({ item }) => (
            <CommentRow
                item={item}
                isReply={item.isReply}
                onLike={handleLikeComment}
                onReply={handleReplyPress}
            />
        ),
        [handleLikeComment, handleReplyPress]
    );

    const keyExtractor = useCallback(
        (item) => (item.isReply ? `reply-${item._id}` : `comment-${item._id}`),
        []
    );

    const handleDismiss = useCallback(() => {
        bottomSheetRef.current?.dismiss();
    }, []);

    const renderBackdrop = useCallback(
        (props) => (
            <BottomSheetBackdrop {...props} disappearsOnIndex={-1} pressBehavior="close" />
        ),
        []
    );

    const renderFooter = useCallback(
        (props) => (
            <BottomSheetFooter {...props} bottomInset={insets.bottom}>
                <View style={[styles.footerWrap, { paddingBottom: Math.max(insets.bottom, 12) }]}>
                    {replyingTo ? (
                        <View style={styles.replyingToWrap}>
                            <Text style={styles.replyingToText} numberOfLines={1}>
                                Replying to @{replyingTo?.user?.name ?? replyingTo?.user?.username ?? 'User'}
                            </Text>
                            <TouchableOpacity onPress={exitReplyMode} hitSlop={12}>
                                <Icon name="x" size={18} color="#aaa" />
                            </TouchableOpacity>
                        </View>
                    ) : null}
                    <View style={styles.inputRow}>
                        <BottomSheetTextInput
                            style={styles.input}
                            placeholder={
                                replyingTo
                                    ? `Reply to @${replyingTo?.user?.name ?? replyingTo?.user?.username ?? 'User'}...`
                                    : 'Add a comment...'
                            }
                            placeholderTextColor="#666"
                            value={newCommentText}
                            onChangeText={setNewCommentText}
                            editable={!posting}
                            multiline
                            maxLength={500}
                        />
                        <TouchableOpacity
                            style={[
                                styles.sendBtn,
                                (!newCommentText.trim() || posting) && styles.sendBtnDisabled,
                            ]}
                            onPress={handleSend}
                            disabled={!newCommentText.trim() || posting}
                        >
                            {posting ? (
                                <ActivityIndicator size="small" color="#fff" />
                            ) : (
                                <Icon name="send" size={20} color="#fff" />
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            </BottomSheetFooter>
        ),
        [
            insets.bottom,
            replyingTo,
            newCommentText,
            posting,
            exitReplyMode,
            handleSend,
        ]
    );

    const ListHeader = useCallback(
        () =>
            loadingComments ? (
                <View style={styles.loadingWrap}>
                    <ActivityIndicator size="small" color="#aaa" />
                </View>
            ) : null,
        [loadingComments]
    );

    const ListEmptyComponent = useCallback(
        () =>
            !loadingComments ? (
                <View style={styles.emptyWrap}>
                    <Icon name="message-circle" size={40} color="#555" />
                    <Text style={styles.emptyText}>No comments yet</Text>
                </View>
            ) : null,
        [loadingComments]
    );

    return (
        <BottomSheetModal
            ref={bottomSheetRef}
            snapPoints={['60%']}
            index={0}
            enablePanDownToClose
            backdropComponent={renderBackdrop}
            footerComponent={renderFooter}
            backgroundStyle={styles.sheetBackground}
            handleIndicatorStyle={styles.handleIndicator}
            keyboardBehavior={Platform.OS === 'ios' ? 'interactive' : 'extend'}
            android_keyboardInputMode="adjustResize"
            onChange={handleSheetChange}
        >
            <View style={styles.container}>
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>Comments</Text>
                    <TouchableOpacity
                        onPress={handleDismiss}
                        style={styles.closeButton}
                        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                    >
                        <Icon name="x" size={24} color="#fff" />
                    </TouchableOpacity>
                </View>
                <BottomSheetFlatList
                    data={flattenedItems}
                    renderItem={renderItem}
                    keyExtractor={keyExtractor}
                    ListHeaderComponent={ListHeader}
                    ListEmptyComponent={ListEmptyComponent}
                    style={styles.list}
                    contentContainerStyle={[
                        styles.listContent,
                        flattenedItems.length === 0 && !loadingComments && { flexGrow: 1 },
                    ]}
                />
            </View>
        </BottomSheetModal>
    );
});

export default CommentsBottomSheetComponent;

const styles = StyleSheet.create({
    sheetBackground: { backgroundColor: '#111' },
    handleIndicator: { backgroundColor: '#666' },
    container: { flex: 1, backgroundColor: '#111' },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: '#222',
    },
    headerTitle: { fontSize: 18, fontWeight: '700', color: '#fff' },
    closeButton: { padding: 4, marginRight: -4 },
    list: { flex: 1, minHeight: 0 },
    listContent: { paddingHorizontal: 16, paddingBottom: 16 },
    commentRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        paddingVertical: 12,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: '#1a1a1a',
        minHeight: COMMENT_ROW_MIN_HEIGHT,
    },
    commentRowReply: {
        marginLeft: 24,
        minHeight: REPLY_ROW_MIN_HEIGHT,
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#222',
        marginRight: 12,
    },
    avatarReply: {
        width: 32,
        height: 32,
        borderRadius: 16,
        marginRight: 10,
    },
    commentBody: { flex: 1 },
    commentHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
        gap: 8,
    },
    username: { fontSize: 14, fontWeight: '700', color: '#fff', flex: 1 },
    timeAgo: { fontSize: 12, color: '#aaa' },
    commentText: { fontSize: 14, color: '#fff', lineHeight: 20 },
    actionsRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6, gap: 16 },
    actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    likeCount: { fontSize: 12, color: '#aaa' },
    replyBtnText: { fontSize: 12, color: '#aaa' },
    loadingWrap: { paddingVertical: 24, alignItems: 'center' },
    emptyWrap: { paddingVertical: 48, alignItems: 'center' },
    emptyText: { fontSize: 15, color: '#666', marginTop: 8 },
    footerWrap: {
        backgroundColor: '#111',
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: '#222',
        paddingHorizontal: 16,
        paddingTop: 12,
    },
    replyingToWrap: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 8,
        paddingHorizontal: 4,
    },
    replyingToText: { fontSize: 12, color: '#aaa', flex: 1 },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        gap: 10,
    },
    input: {
        flex: 1,
        minHeight: 44,
        maxHeight: 100,
        backgroundColor: '#1c1c1e',
        borderRadius: 22,
        paddingHorizontal: 16,
        paddingVertical: 12,
        fontSize: 15,
        color: '#fff',
    },
    sendBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#0ea5e9',
        justifyContent: 'center',
        alignItems: 'center',
    },
    sendBtnDisabled: { backgroundColor: '#333', opacity: 0.7 },
});
