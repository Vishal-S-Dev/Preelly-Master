import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TextInput,
    TouchableOpacity,
    Alert,
    ActivityIndicator,
    Image
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useSelector, useDispatch } from 'react-redux';
import Icon from 'react-native-vector-icons/Feather';
import { launchImageLibrary } from 'react-native-image-picker';
import { productService } from '../services/api';
import { fetchCategories } from '../store/slices/categorySlice';
import { selectIsAuthenticated } from '../store/slices/authSlice';
import {
    COLORS,
    PRODUCT_CONDITIONS,
    MAX_VIDEO_SIZE,
    MAX_IMAGE_SIZE,
    MAX_IMAGES
} from '../utils/constants';

import Layout from '../components/Layout/Layout';

function PostAddScreen() {
    const navigation = useNavigation();
    const dispatch = useDispatch();
    const isAuthenticated = useSelector(selectIsAuthenticated);
    const { categories } = useSelector((state) => state.categories);

    const [formData, setFormData] = useState({
        video: null,
        images: [],
        title: '',
        category: null,
        price: '',
        location: '',
        brand: '',
        condition: '',
        description: '',
    });

    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
    const [showConditionDropdown, setShowConditionDropdown] = useState(false);

    useEffect(() => {
        if (!isAuthenticated) {
            //navigation.replace('Login');
            return;
        }

        // Load categories
        if (categories.length === 0) {
            dispatch(fetchCategories());
        }
    }, [isAuthenticated, navigation, dispatch, categories.length]);

    // 📌 PICK VIDEO
    const pickVideo = async () => {
        const result = await launchImageLibrary({
            mediaType: 'video',
            selectionLimit: 1,
        });

        if (result.didCancel) return;

        const file = result.assets[0];

        if (!file) return;

        if (file.fileSize > MAX_VIDEO_SIZE) {
            Alert.alert('File too large', 'Video must be less than 50MB');
            return;
        }

        setFormData({ ...formData, video: file });
        setErrors({ ...errors, video: null });
    };

    // 📌 PICK IMAGES
    const pickImages = async () => {
        const remainingSlots = MAX_IMAGES - formData.images.length;

        const result = await launchImageLibrary({
            mediaType: 'photo',
            selectionLimit: remainingSlots,
        });

        if (result.didCancel) return;

        const validImages = result.assets.filter(img => img.fileSize <= MAX_IMAGE_SIZE);

        setFormData({
            ...formData,
            images: [...formData.images, ...validImages],
        });
    };

    // REMOVE IMAGE
    const removeImage = (index) => {
        const newImages = formData.images.filter((_, i) => i !== index);
        setFormData({ ...formData, images: newImages });
    };

    const removeVideo = () => {
        setFormData({ ...formData, video: null });
    };

    // VALIDATION
    const validateForm = () => {
        const newErrors = {};

        if (!formData.video) newErrors.video = 'Product video is required';
        if (!formData.title.trim()) newErrors.title = 'Title is required';
        if (!formData.category) newErrors.category = 'Category is required';
        if (!formData.price.trim()) newErrors.price = 'Price is required';
        if (!formData.condition) newErrors.condition = 'Condition is required';
        if (!formData.description.trim()) newErrors.description = 'Description is required';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async () => {
        if (!validateForm()) {
            Alert.alert('Validation Error', 'Please fill all required fields');
            return;
        }

        setLoading(true);
        try {
            const data = {
                video: formData.video,
                images: formData.images,
                title: formData.title.trim(),
                categoryId: formData.category._id,
                price: parseFloat(formData.price),
                location: formData.location,
                brand: formData.brand,
                condition: formData.condition,
                description: formData.description,
            };

            await productService.createProduct(data);

            Alert.alert('Success', 'Your ad has been posted successfully', [
                { text: 'OK', onPress: () => navigation.goBack() },
            ]);
        } catch (error) {
            Alert.alert('Error', error?.response?.data?.message || 'Failed to post ad.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Layout showHeader={true}>
            <SafeAreaView style={styles.container}>
                <ScrollView style={styles.scrollView} contentContainerStyle={{ paddingBottom: 40 }}>

                    {/* HEADER */}
                    <View style={styles.header}>
                        <Text style={styles.pageTitle}>Post Your Ad</Text>
                    </View>

                    {/* VIDEO */}
                    <View style={styles.formSection}>
                        <Text style={styles.label}>Product Video *</Text>

                        {formData.video ? (
                            <View style={styles.mediaPreview}>
                                <Image
                                    source={{ uri: formData.video.uri }}
                                    style={styles.videoPreview}
                                />
                                <TouchableOpacity style={styles.removeButton} onPress={removeVideo}>
                                    <Icon name="x" size={18} color="#fff" />
                                </TouchableOpacity>
                            </View>
                        ) : (
                            <TouchableOpacity style={styles.uploadArea} onPress={pickVideo}>
                                <Icon name="video" size={32} color={COLORS.gray[400]} />
                                <Text style={styles.uploadText}>Upload Video</Text>
                            </TouchableOpacity>
                        )}

                        {errors.video && <Text style={styles.errorText}>{errors.video}</Text>}
                    </View>

                    {/* IMAGES */}
                    <View style={styles.formSection}>
                        <Text style={styles.label}>Additional Images</Text>

                        <View style={styles.imagesContainer}>
                            {formData.images.map((img, i) => (
                                <View key={i} style={styles.imagePreview}>
                                    <Image source={{ uri: img.uri }} style={styles.thumbnail} />
                                    <TouchableOpacity
                                        style={styles.removeImageButton}
                                        onPress={() => removeImage(i)}
                                    >
                                        <Icon name="x" size={14} color="#fff" />
                                    </TouchableOpacity>
                                </View>
                            ))}

                            {formData.images.length < MAX_IMAGES && (
                                <TouchableOpacity style={styles.addImageButton} onPress={pickImages}>
                                    <Icon name="image" size={26} color={COLORS.gray[400]} />
                                </TouchableOpacity>
                            )}
                        </View>
                    </View>

                    {/* TITLE */}
                    <View style={styles.formSection}>
                        <Text style={styles.label}>Title *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter product title"
                            value={formData.title}
                            onChangeText={(text) => setFormData({ ...formData, title: text })}
                        />
                        {errors.title && <Text style={styles.errorText}>{errors.title}</Text>}
                    </View>

                    {/* CATEGORY */}
                    <View style={styles.formSection}>
                        <Text style={styles.label}>Category *</Text>

                        <TouchableOpacity
                            style={styles.dropdown}
                            onPress={() => setShowCategoryDropdown(!showCategoryDropdown)}
                        >
                            <Text>
                                {formData.category ? formData.category.name : 'Select category'}
                            </Text>
                            <Icon name="chevron-down" size={20} />
                        </TouchableOpacity>

                        {showCategoryDropdown && (
                            <View style={styles.dropdownList}>
                                <ScrollView>
                                    {categories.map((cat) => (
                                        <TouchableOpacity
                                            key={cat._id}
                                            style={styles.dropdownItem}
                                            onPress={() => {
                                                setFormData({ ...formData, category: cat });
                                                setShowCategoryDropdown(false);
                                            }}
                                        >
                                            <Text>{cat.name}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </ScrollView>
                            </View>
                        )}

                        {errors.category && <Text style={styles.errorText}>{errors.category}</Text>}
                    </View>

                    {/* PRICE */}
                    <View style={styles.formSection}>
                        <Text style={styles.label}>Price *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter price"
                            keyboardType="numeric"
                            value={formData.price}
                            onChangeText={(text) =>
                                setFormData({ ...formData, price: text.replace(/[^0-9]/g, '') })
                            }
                        />
                        {errors.price && <Text style={styles.errorText}>{errors.price}</Text>}
                    </View>

                    {/* DESCRIPTION */}
                    <View style={styles.formSection}>
                        <Text style={styles.label}>Description *</Text>
                        <TextInput
                            style={styles.textArea}
                            placeholder="Describe your product"
                            value={formData.description}
                            onChangeText={(text) =>
                                setFormData({ ...formData, description: text })
                            }
                            multiline
                        />
                        {errors.description && (
                            <Text style={styles.errorText}>{errors.description}</Text>
                        )}
                    </View>

                    {/* BUTTONS */}
                    <View style={styles.buttonContainer}>
                        <TouchableOpacity style={styles.cancelButton} onPress={() => navigation.goBack()}>
                            <Text style={styles.cancelButtonText}>Cancel</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.submitButton}
                            onPress={handleSubmit}
                            disabled={loading}
                        >
                            {loading ? <ActivityIndicator color="#fff" /> : (
                                <Text style={styles.submitButtonText}>Post Ad</Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </SafeAreaView>
        </Layout>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.gray[50] },
    scrollView: { flex: 1 },
    header: { paddingHorizontal: 16, paddingTop: 16 },
    pageTitle: { fontSize: 24, fontWeight: 'bold' },
    formSection: { backgroundColor: '#fff', margin: 16, padding: 16, borderRadius: 10 },
    label: { fontSize: 14, fontWeight: '600', marginBottom: 10 },
    uploadArea: {
        borderWidth: 2,
        borderStyle: 'dashed',
        borderColor: COLORS.gray[300],
        padding: 25,
        alignItems: 'center',
        borderRadius: 10,
    },
    uploadText: { color: COLORS.gray[500], marginTop: 10 },
    mediaPreview: { position: 'relative' },
    videoPreview: { width: '100%', height: 200, borderRadius: 10 },
    removeButton: {
        position: 'absolute',
        top: 10,
        right: 10,
        backgroundColor: 'black',
        padding: 6,
        borderRadius: 20,
    },
    imagesContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
    imagePreview: { position: 'relative', width: 80, height: 80 },
    thumbnail: { width: '100%', height: '100%', borderRadius: 8 },
    removeImageButton: {
        position: 'absolute',
        top: 5,
        right: 5,
        backgroundColor: 'rgba(0,0,0,0.7)',
        padding: 4,
        borderRadius: 20,
    },
    addImageButton: {
        width: 80,
        height: 80,
        borderWidth: 2,
        borderStyle: 'dashed',
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        borderColor: COLORS.gray[300],
    },
    input: {
        borderWidth: 1,
        borderColor: COLORS.gray[300],
        borderRadius: 8,
        padding: 12,
        backgroundColor: '#fff',
    },
    textArea: {
        borderWidth: 1,
        borderColor: COLORS.gray[300],
        borderRadius: 8,
        padding: 12,
        minHeight: 120,
        backgroundColor: '#fff',
    },
    dropdown: {
        borderWidth: 1,
        borderColor: COLORS.gray[300],
        padding: 12,
        borderRadius: 8,
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    dropdownList: {
        marginTop: 5,
        backgroundColor: '#fff',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.gray[300],
        maxHeight: 200,
    },
    dropdownItem: {
        padding: 12,
        borderBottomWidth: 1,
        borderColor: COLORS.gray[200]
    },
    errorText: { color: 'red', marginTop: 4, fontSize: 12 },
    buttonContainer: { flexDirection: 'row', gap: 10, marginHorizontal: 16 },
    cancelButton: {
        flex: 1,
        backgroundColor: COLORS.gray[200],
        padding: 14,
        borderRadius: 8,
        alignItems: 'center',
    },
    submitButton: {
        flex: 1,
        backgroundColor: COLORS.primary[600],
        padding: 14,
        borderRadius: 8,
        alignItems: 'center',
    },
    cancelButtonText: { color: COLORS.gray[700], fontWeight: '600' },
    submitButtonText: { color: '#fff', fontWeight: '600' }
});

export default PostAddScreen;
