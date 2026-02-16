import React, {useRef, useEffect, useState, useCallback, memo} from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Alert,
    Share,
    Image,
    useWindowDimensions,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useSelector, useDispatch} from 'react-redux';
import Video from 'react-native-video';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import io from 'socket.io-client';
import {interactionService} from '../../services/api';
import {selectIsAuthenticated} from '../../store/slices/authSlice';
import {selectIsMuted, toggleMute} from '../../store/slices/uiSlice';
import {getMediaUrl, formatPrice, formatCount, formatDate} from '../../utils/helpers';
import {COLORS, SOCKET_URL} from '../../utils/constants';
import {getFontFamily} from "../../../assets/fonts/helper";
import TabBarIcon from "../TabBarIcon";
import CommentsBottomSheet from './CommentsBottomSheet';
import DoubleTapLike from "../DoubleTapLike";
import Icon from "../Icon";
import Feather from "react-native-vector-icons/Feather";
import {useVideoThumbnail} from "../../utils/useVideoThumbnail";

let sharedSocket = null;

function getSocket() {
    if (!sharedSocket) sharedSocket = io(SOCKET_URL);
    return sharedSocket;
}

function ProductReelCard({product, isVisible}) {
    const {height} = useWindowDimensions();
    const navigation = useNavigation();
    const dispatch = useDispatch();

    const isAuthenticated = useSelector(selectIsAuthenticated);
    const isMuted = useSelector(selectIsMuted);

    const videoRef = useRef(null);
    const commentsSheetRef = useRef(null);

    const [isPlaying, setIsPlaying] = useState(false);
    const [isLiked, setIsLiked] = useState(false);
    const [isSaved, setIsSaved] = useState(false);
    const [likeCount, setLikeCount] = useState(product.likes?.length || 0);
    const [viewCount, setViewCount] = useState(product.views || 0);
    const [commentCount, setCommentCount] = useState(0);
    const [hasIncrementedView, setHasIncrementedView] = useState(false);

    const shouldRenderVideo = isVisible && product.video;
    /*const videoUrl = getMediaUrl(product.video);
    const poster = useVideoThumbnail(videoUrl);*/
    const fetchCommentCount = useCallback(async () => {
        try {
            const res = await interactionService.getCommentCount(product._id);
            setCommentCount(res.data.count);
        } catch {
        }
    }, [product._id]);

    useEffect(() => {
        if (isAuthenticated) {
            interactionService.checkLiked(product._id).then(res => setIsLiked(res.data.liked));
            interactionService.checkSaved(product._id).then(res => setIsSaved(res.data.saved));
        }
        fetchCommentCount();
    }, [isAuthenticated, product._id]);

    useEffect(() => {
        if (isVisible) {
            setIsPlaying(true);

            if (!hasIncrementedView) {
                interactionService.incrementView(product._id).then(res => {
                    setViewCount(res.data.views);
                    setHasIncrementedView(true);
                });
            }
        } else {
            setIsPlaying(false);
            videoRef.current?.seek(0);
        }
    }, [isVisible]);

    useEffect(() => {
        return () => {
            videoRef.current = null;
        };
    }, []);

    const handleLike = async () => {
        if (!isAuthenticated) return Alert.alert('Login Required', 'Please login');
        const prev = isLiked;
        setIsLiked(!prev);
        setLikeCount(prev ? likeCount - 1 : likeCount + 1);
        try {
            const res = await interactionService.likeProduct(product._id);
            setIsLiked(res.data.liked);
            setLikeCount(res.data.likeCount);
        } catch {
            setIsLiked(prev);
            setLikeCount(prev ? likeCount + 1 : likeCount - 1);
        }
    };

    const handleSaveReel = async () => {
        if (!isAuthenticated) return Alert.alert('Login Required', 'Please login');
        const prev = isSaved;
        setIsSaved(!prev);
        try {
            const res = await interactionService.saveProduct(product._id);
            setIsSaved(res.data.saved);
        } catch {
            setIsSaved(prev);
        }
    };

    const handleShare = async () => {
        try {
            const url = `https://reelsmarket.com/products/${product._id}`;
            await Share.share({message: `${product.title} - ${formatPrice(product.price)}\n${url}`});
        } catch {
            Alert.alert('Error', 'Failed to share');
        }
    };

    return (
        <TouchableOpacity activeOpacity={1} style={[styles.container, {height}]}>

            <View style={styles.mediaContainer}>
                {shouldRenderVideo ? (
                    <Video
                        ref={videoRef}
                        source={{uri: getMediaUrl(product.video)}}
                        style={styles.media}
                        resizeMode="cover"
                        repeat
                        muted={isMuted}
                        paused={!isPlaying}
                        /*poster={{uri: getMediaUrl(product.video)}}*/
                        posterResizeMode="cover"
                        playInBackground={false}
                        playWhenInactive={false}
                        ignoreSilentSwitch="ignore"
                        progressUpdateInterval={250}
                        maxBitRate={1200000}
                        bufferConfig={{
                            minBufferMs: 15000,
                            maxBufferMs: 50000,
                            bufferForPlaybackMs: 2500,
                            bufferForPlaybackAfterRebufferMs: 5000,
                        }}
                    />
                ) : (
                    <Image
                        style={styles.media}
                        source={{uri: getMediaUrl(product.video)}}
                    />
                )}
            </View>


            {/*<LinearGradient
                colors={['rgba(0,0,0,0.6)', 'transparent', 'rgba(0,0,0,0.85)']}
                locations={[0, 0.5, 1]}
                style={styles.overlay}
            />*/}
            {/* RIGHT ACTIONS */}


            <View style={styles.rightActions}>
                <TouchableOpacity onPress={() => dispatch(toggleMute())} style={styles.actionButton}>
                    <MaterialCommunityIcons name={isMuted ? 'volume-off' : 'volume-high'} size={33} color="#fff"/>
                </TouchableOpacity>
                <Text style={styles.actionCount}></Text>

                <TouchableOpacity onPress={handleLike} style={styles.actionButton}>
                    {/*<MaterialCommunityIcons name="heart" size={24} color={isLiked ? '#ef4444' : '#fff'}/>*/}
                    <View style={styles.iconShadow}>
                        <MaterialCommunityIcons
                            name="heart"
                            size={33}
                            color={isLiked ? '#ef4444' : '#fff'}
                        />
                    </View>
                </TouchableOpacity>


                <Text style={styles.actionCount}>{formatCount(likeCount)}</Text>

                <TouchableOpacity onPress={() => commentsSheetRef.current?.present()} style={styles.actionButton}>
                    <MaterialCommunityIcons name="comment-multiple" size={33} color="#fff"/>
                </TouchableOpacity>
                <Text style={styles.actionCount}>{formatCount(commentCount)}</Text>

                <TouchableOpacity onPress={handleShare} style={styles.actionButton}>
                    <MaterialCommunityIcons name="share" size={33} color="#fff"/>
                </TouchableOpacity>
                <Text style={styles.actionCount}></Text>
                <TouchableOpacity onPress={() => commentsSheetRef.current?.present()} style={styles.actionButton}>
                    <MaterialCommunityIcons name="chat-processing" size={33} color="#fff"/>
                </TouchableOpacity>
                <Text style={styles.actionCount}>{''}</Text>
                <TouchableOpacity onPress={handleSaveReel} style={styles.actionButton}>
                    <MaterialCommunityIcons name="bookmark" size={33} color={isSaved ? '#eab308' : '#fff'}/>
                </TouchableOpacity>

            </View>

            {/* BOTTOM INFO */}
            <TouchableOpacity
                style={styles.bottomContent}
                onPress={() => navigation.navigate('ProductDetailsScreen', {productId: product._id})}
            >
                {product.category.name === 'Vehicles' && (
                    <Text style={styles.location}>
                        {product.brand} • {product.purchaseYear}
                    </Text>
                )}
                <Text style={styles.location}>{'Posted:'}{formatDate(product.createdAt)} • {product.location}</Text>
                <Text style={styles.viewsText}>{formatCount(viewCount)} views</Text>
                <Text style={[styles.details, { textDecorationLine: 'underline' }]}>
                    View full details &gt;
                </Text>
            </TouchableOpacity>

            <View style={styles.topContent}>
                <Text style={styles.productTitle} numberOfLines={1}>{product.title}</Text>
                <View style={styles.row}>
                    {/*<Text style={styles.price}>{formatPrice(product.price)}</Text>*/}
                    <Text style={styles.price}>{product.currency} {product.price}</Text>
                    <Text style={styles.sold}>{'Sold'}</Text>

                </View>
            </View>

            {/*<TouchableOpacity style={styles.muteButton} onPress={() => dispatch(toggleMute())}>
                <Icon name={isMuted ? 'volume-x' : 'volume-2'} size={20} color="#fff"/>
            </TouchableOpacity>*/}

            <CommentsBottomSheet
                ref={commentsSheetRef}
                socket={getSocket()}
                productId={product._id}
                onCommentCountChange={setCommentCount}
                onSyncCommentCount={fetchCommentCount}
            />

            {/*<DoubleTapLike onLike={handleLike}/>*/}
        </TouchableOpacity>
    );
}

export default memo(ProductReelCard);

const styles = StyleSheet.create({
    container: {flex: 1, backgroundColor: '#000'},
    mediaContainer: {...StyleSheet.absoluteFillObject},
    media: {width: '100%', height: '100%'},
    overlay: {...StyleSheet.absoluteFillObject},

    rightActions: {position: 'absolute', right: 16, bottom: 100, alignItems: 'center'},
    actionButton: {
        width: 32,
        height: 32,
        borderRadius: 21,
       /* backgroundColor: 'rgba(0,0,0,0.4)',*/
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 2
    },
    actionCount: {color: '#fff', fontSize: 12, marginBottom: 10,  textShadowColor: 'rgba(67,67,67,0.53)',
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 6, fontWeight: '600'},

    bottomContent: {position: 'absolute', bottom: 20, left: 16, right: 16},
    topContent: {position: 'absolute', top: 100, left: 16, right: 16},
    /*productTitle: {color: '#fff', fontSize: 14, fontFamily: getFontFamily('Inter-Bold', '800')},*/
    productTitle: {color: '#fff',
        fontSize: 21,
        fontWeight: 'bold',

        textShadowColor: 'rgba(67,67,67,0.53)',
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 6,
    },
    price: {
        color: COLORS.gray[900],
        fontSize: 18,
        fontWeight: 'bold',
        backgroundColor: 'rgba(255,255,255,0.85)',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
        alignSelf: 'flex-start',
        marginBottom: 4,
        marginTop: 6,
        marginEnd: 16,
        fontFamily: 'Inter-Bold',
    },

    sold: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
        backgroundColor: 'rgba(248,14,14,0.85)',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
        alignSelf: 'flex-start',
        marginBottom: 4,
        marginTop: 6,
        marginEnd: 16
    },
    location: {
        color: '#fff',
        fontSize: 12,
        fontWeight:'400',

        textShadowColor: 'rgba(67,67,67,0.53)',
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 6,
    },
    viewsText: {
        color: '#fff',
        fontSize: 12,
        marginTop: 2,
        fontWeight:'400',

        textShadowColor: 'rgba(67,67,67,0.53)',
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 6,
    },

    muteButton: {
        position: 'absolute',
        top: 50,
        right: 20,
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(0,0,0,0.6)',
        justifyContent: 'center',
        alignItems: 'center'
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
    },
    details: {
        color: '#ffffff',
        textDecorationLine: 'underline',


    },
    iconShadow: {
        shadowColor: '#ef2323',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.8,
        shadowRadius: 6,
        elevation: 8,
    }
});


/*
import React, {useRef, useEffect, useState, useCallback} from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Alert,
    Share,
    Image,
    useWindowDimensions,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useSelector, useDispatch} from 'react-redux';
import Video from 'react-native-video';
//import Icon from 'react-native-vector-icons/Feather';
import IconAwesome from 'react-native-vector-icons/FontAwesome5';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import io from 'socket.io-client';
import {interactionService, userService} from '../../services/api';
import {selectIsAuthenticated} from '../../store/slices/authSlice';
import {selectIsMuted, toggleMute} from '../../store/slices/uiSlice';
import {getMediaUrl, formatPrice, formatCount, formatDate} from '../../utils/helpers';
import {COLORS, SOCKET_URL} from '../../utils/constants';
import {getFontFamily} from "../../../assets/fonts/helper";
import TabBarIcon from "../TabBarIcon";
import CommentsBottomSheet from './CommentsBottomSheet';
import {useBottomTabBarHeight} from "@react-navigation/bottom-tabs";
import DoubleTapLike from "../DoubleTapLike";
import AppIcon from "../AppIcon";
import Icon from "../Icon";

let sharedSocket = null;

function getSocket() {
    if (!sharedSocket) sharedSocket = io(SOCKET_URL);
    return sharedSocket;
}

function ProductReelCard({product, isVisible, reelHeight}) {
    const {height: windowHeight} = useWindowDimensions();
    const tabBarHeight = useBottomTabBarHeight();
    const actualCardHeight = windowHeight
    const cardHeight = actualCardHeight//reelHeight ?? windowHeight - tabBarHeight;
    const navigation = useNavigation();
    const dispatch = useDispatch();

    const isAuthenticated = useSelector(selectIsAuthenticated);
    const isMuted = useSelector(selectIsMuted);
    const videoRef = useRef(null);
    const commentsSheetRef = useRef(null);

    const [isPlaying, setIsPlaying] = useState(false);
    const [isLiked, setIsLiked] = useState(false);
    const [isSaved, setIsSaved] = useState(false);
    const [isFollowing, setIsFollowing] = useState(false);

    const [likeCount, setLikeCount] = useState(product.likes?.length || 0);
    const [viewCount, setViewCount] = useState(product.views || 0);
    const [commentCount, setCommentCount] = useState(0);
    const [showMoreMenu, setShowMoreMenu] = useState(false);
    const [hasIncrementedView, setHasIncrementedView] = useState(false);


    const fetchCommentCount = useCallback(async () => {
        try {
            const res = await interactionService.getCommentCount(product._id);
            setCommentCount(res.data.count);
        } catch {
        }
    }, [product._id]);

    useEffect(() => {
        if (isAuthenticated) {
            interactionService.checkLiked(product._id).then(res => setIsLiked(res.data.liked));
            interactionService.checkSaved(product._id).then(res => setIsSaved(res.data.saved));
        }
        fetchCommentCount();
    }, [isAuthenticated, product._id]);

    // Handle visibility autoplay + view count
    useEffect(() => {
        if (isVisible) {
            setIsPlaying(true);

            if (!hasIncrementedView) {
                interactionService.incrementView(product._id).then(res => {
                    setViewCount(res.data.views);
                    setHasIncrementedView(true);
                });
            }
        } else {
            setIsPlaying(false);
        }
    }, [isVisible]);

    const handleLike = async () => {
        if (!isAuthenticated) {
            Alert.alert('Login Required', 'Please login to like products');
            return;
        }

        const prev = isLiked;
        setIsLiked(!prev);
        setLikeCount(prev ? likeCount - 1 : likeCount + 1);

        try {
            const res = await interactionService.likeProduct(product._id);
            setIsLiked(res.data.liked);
            setLikeCount(res.data.likeCount);
        } catch {
            setIsLiked(prev);
            setLikeCount(prev ? likeCount + 1 : likeCount - 1);
        }
    };

    const handleSaveReel = async () => {
        if (!isAuthenticated) {
            Alert.alert('Login Required', 'Please login to like products');
            return;
        }

        const prev = isSaved;
        setIsSaved(!prev);
        try {
            const res = await interactionService.saveProduct(product._id);
            setIsSaved(res.data.saved);
        } catch {
            setIsSaved(prev);
        }
    }

    const handleDoubleClick = () => {
        if (!isLiked && isAuthenticated) handleLike();
    };
    const handleDoubleClickSave = () => {
        if (!isSaved && isAuthenticated) handleSaveReel();
    };

    const handleShare = async () => {
        try {
            const url = `https://reelsmarket.com/products/${product._id}`;
            const message = `${product.title} - ${formatPrice(product.price)}\n${url}`;

            await Share.share({message});
        } catch {
            Alert.alert('Error', 'Failed to share');
        }
    };

    const openCommentsSheet = () => {
        commentsSheetRef.current?.present();
    };

    return (
        <TouchableOpacity
            activeOpacity={1}
            onLongPress={handleDoubleClick}
            style={[styles.container, {height: cardHeight}]}>

            {/!* Media *!/}
            <View style={styles.mediaContainer}>
                {product.video ? (
                    <Video
                        ref={videoRef}
                        source={{uri: getMediaUrl(product.video)}}
                        style={styles.media}
                        muted={isMuted}
                        repeat
                        paused={!isPlaying}
                        resizeMode="cover"
                    />
                ) : (
                    <Image
                        style={styles.media}
                        source={{
                            uri: getMediaUrl(product?.images?.[0]) || 'https://via.placeholder.com/400',
                        }}
                        contentFit="cover"
                        cachePolicy="memory-disk"  // like FastImage caching
                    />
                )}
            </View>

            {/!* Gradient *!/}
            <LinearGradient
                colors={['rgba(0,0,0,0.72)', 'transparent', 'transparent', 'transparent', 'transparent', 'transparent', 'rgba(0,0,0,0.82)']}
                style={styles.overlay}/>
            <DoubleTapLike onLike={() => console.log('Liked ❤️')} />
            {/!* RIGHT ACTION BUTTONS *!/}
            <View style={styles.rightActions}>
                {/!* Like *!/}
                <TouchableOpacity onPress={handleLike} style={[styles.actionButton]}>
                    {/!*<MaterialCommunityIcons name="heart" size={21} color={isLiked ? '#ef4444' : '#fff'}/>*!/}
                    <Icon name="heart" size={28} color="white" />
                </TouchableOpacity>
                <Text style={styles.actionCount}>{formatCount(likeCount)}</Text>

                {/!* Comments *!/}
                <TouchableOpacity
                    onPress={openCommentsSheet}
                    style={styles.actionButton}
                >
                    <MaterialCommunityIcons name="comment-multiple" size={21} color="#fff"/>
                </TouchableOpacity>
                <Text style={styles.actionCount}>{formatCount(commentCount)}</Text>

                {/!* Share *!/}
                <TouchableOpacity onPress={handleShare} style={styles.actionButton}>
                    <MaterialCommunityIcons name="share" size={21} color="#fff"/>
                </TouchableOpacity>
                <Text style={styles.actionCount}>{''}</Text>

                {/!* Chat *!/}
                <TouchableOpacity onPress={handleShare} style={styles.actionButton}>
                    <MaterialCommunityIcons name="chat-processing" size={21} color="#fff"/>
                </TouchableOpacity>
                <Text style={styles.actionCount}>{''}</Text>

                {/!* Save *!/}
                <TouchableOpacity
                    onPress={() => handleSaveReel()}
                    style={[styles.actionButton]}
                >
                    <MaterialCommunityIcons name="bookmark" size={21} color={isSaved ? '#eab308' : '#fff'}/>
                </TouchableOpacity>
            </View>

            {/!* BOTTOM CONTENT *!/}
            <TouchableOpacity style={styles.bottomContent} onPress={() => navigation.navigate('ProductDetailsScreen', { productId: product._id })}>
                <View >
                    {product.seller && (
                        <View style={styles.sellerInfo}>
                            <Text style={styles.price}>{formatPrice(product.price)}</Text>

                            <View style={styles.item}>
                                <Text style={[styles.sellerName]}>{'@'}</Text>
                                <Text style={[styles.sellerName]}>{product.seller.name}</Text>
                                <MaterialCommunityIcons name="check-decagram" size={21} color="#0826ea"/>
                            </View>
                            <Text style={styles.productTitle} numberOfLines={1}>{product.title}</Text>
                            <View style={styles.row}>
                                <View style={styles.item}>
                                    <TabBarIcon name="calendar" color={"#fff"} size={12}/>
                                    <Text style={styles.location}>{formatDate(product.createdAt)}</Text>
                                </View>

                                <View style={styles.item}>
                                    <TabBarIcon name="location" color={"#fff"} size={12}/>
                                    <Text style={styles.location}>{product.location}</Text>
                                </View>
                            </View>
                            <View style={styles.item}>
                                <TabBarIcon name="eye" color={"#fff"} size={12}/>
                                <Text style={styles.viewsText}>{product.views} views</Text>
                            </View>

                        </View>

                    )}
                </View>
            </TouchableOpacity>


            {/!* MUTE *!/}
            <TouchableOpacity
                style={styles.muteButton}
                onPress={() => dispatch(toggleMute())}
            >
                <Icon name={isMuted ? 'volume-x' : 'volume-2'} size={20} color="#fff"/>
            </TouchableOpacity>

            {/!*<TouchableOpacity style={styles.topTitleContainer}
                              onPress={() => navigation.navigate('ProductDetail', { productId: product._id })}>
                <Text style={styles.productTitle} numberOfLines={2} >
                    {product.title}
                </Text>
                <Text style={styles.price}>{formatPrice(product.price)}</Text>
            </TouchableOpacity>*!/}

            <CommentsBottomSheet
                ref={commentsSheetRef}
                socket={getSocket()}
                productId={product._id}
                onCommentCountChange={setCommentCount}
                onSyncCommentCount={fetchCommentCount}
            />
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {flex: 1, backgroundColor: '#000'},
    mediaContainer: {...StyleSheet.absoluteFillObject},
    media: {width: '100%', height: '100%'},
    overlay: {...StyleSheet.absoluteFillObject},
    rightActions: {
        position: 'absolute',
        right: 16,
        bottom: 100,
        alignItems: 'center',
    },
    actionButton: {
        width: 38,
        height: 38,
        borderRadius: 24,
        backgroundColor: 'rgba(5,5,5,0.21)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 0,
    },
    actionCount: {color: '#fff', fontSize: 12},
    bottomContent: {
        position: 'absolute',
        bottom: 15,
        left: 16,
        right: 16,
    },
    sellerInfo: {marginBottom: 10},
    sellerName: {color: '#fff', fontSize: 15, fontFamily : getFontFamily('Inter-Bold','800'), marginEnd : 4},
    productTitle: {color: '#fff', fontSize: 13, marginBottom: 2 ,fontFamily : getFontFamily('Inter-Bold','400')},
    price: {
        color: COLORS.gray[900],
        fontSize: 18,
        fontWeight: 'bold',
        backgroundColor: "rgba(255,255,255,0.75)",
        paddingVertical: 2,
        paddingHorizontal: 6,
        borderRadius: 4,
        alignSelf: 'flex-start',
        marginTop:2
    },
    muteButton: {
        position: 'absolute',
        top: 50,/!**!/
        right: 20,
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(0,0,0,0.6)',
        justifyContent: 'center',
        alignItems: 'center',
    },

    topTitleContainer: {
        position: 'absolute',
        top: 50,
        left: 10,
        height: 'auto',
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
        marginRight: 80
    },
    row: {
        flexDirection: "row",
        alignItems: "center",
        marginRight: 12, // small controlled gap
    },

    item: {
        flexDirection: "row",
        alignItems: "center",
        flex: 1,
    },
    text: {
        color: "rgba(255,255,255,0.75)",
        fontSize: 14,
        fontWeight: "300",
        marginLeft: 4,
    },
    location: {
        color: "rgba(255,255,255,0.75)",
        fontSize: 12,
        fontWeight: "300",
        marginLeft: 4,
    },
    viewsText: {
        color: "rgba(255,255,255,0.75)",
        fontSize: 12,
        fontWeight: "300",
        marginLeft: 4,
    },

});

export default ProductReelCard;
*/
