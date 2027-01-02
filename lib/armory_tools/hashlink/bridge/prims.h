// arrays.c.h
DEFINE_PRIM(_BYTES, kinc_bytebuffer_alloc, _I32);
DEFINE_PRIM(_VOID, kinc_bytebuffer_free, _BYTES);
DEFINE_PRIM(_I32, kinc_bytearray_getint8, _BYTES _I32);
DEFINE_PRIM(_I32, kinc_bytearray_getuint8, _BYTES _I32);
DEFINE_PRIM(_I32, kinc_bytearray_getint16, _BYTES _I32);
DEFINE_PRIM(_I32, kinc_bytearray_getuint16, _BYTES _I32);
DEFINE_PRIM(_I32, kinc_bytearray_getint32, _BYTES _I32);
DEFINE_PRIM(_I64, kinc_bytearray_getuint32, _BYTES _I32);
DEFINE_PRIM(_F32, kinc_bytearray_getfloat32, _BYTES _I32);
DEFINE_PRIM(_F64, kinc_bytearray_getfloat64, _BYTES _I32);
DEFINE_PRIM(_VOID, kinc_bytearray_setint8, _BYTES _I32 _I32);
DEFINE_PRIM(_VOID, kinc_bytearray_setuint8, _BYTES _I32 _I32);
DEFINE_PRIM(_VOID, kinc_bytearray_setint16, _BYTES _I32 _I32);
DEFINE_PRIM(_VOID, kinc_bytearray_setuint16, _BYTES _I32 _I32);
DEFINE_PRIM(_VOID, kinc_bytearray_setint32, _BYTES _I32 _I32);
DEFINE_PRIM(_VOID, kinc_bytearray_setuint32, _BYTES _I32 _I64);
DEFINE_PRIM(_VOID, kinc_bytearray_setfloat32, _BYTES _I32 _F32);
DEFINE_PRIM(_VOID, kinc_bytearray_setfloat64, _BYTES _I32 _F64);
DEFINE_PRIM(_I32, kinc_bytearray_getint16_le, _BYTES _I32);
DEFINE_PRIM(_I32, kinc_bytearray_getuint16_le, _BYTES _I32);
DEFINE_PRIM(_I32, kinc_bytearray_getint32_le, _BYTES _I32);
DEFINE_PRIM(_I64, kinc_bytearray_getuint32_le, _BYTES _I32);
DEFINE_PRIM(_F32, kinc_bytearray_getfloat32_le, _BYTES _I32);
DEFINE_PRIM(_F64, kinc_bytearray_getfloat64_le, _BYTES _I32);
DEFINE_PRIM(_VOID, kinc_bytearray_setint16_le, _BYTES _I32 _I32);
DEFINE_PRIM(_VOID, kinc_bytearray_setuint16_le, _BYTES _I32 _I32);
DEFINE_PRIM(_VOID, kinc_bytearray_setint32_le, _BYTES _I32 _I32);
DEFINE_PRIM(_VOID, kinc_bytearray_setuint32_le, _BYTES _I32 _I64);
DEFINE_PRIM(_VOID, kinc_bytearray_setfloat32_le, _BYTES _I32 _F32);
DEFINE_PRIM(_VOID, kinc_bytearray_setfloat64_le, _BYTES _I32 _F64);
DEFINE_PRIM(_I32, kinc_bytearray_getint16_be, _BYTES _I32);
DEFINE_PRIM(_I32, kinc_bytearray_getuint16_be, _BYTES _I32);
DEFINE_PRIM(_I32, kinc_bytearray_getint32_be, _BYTES _I32);
DEFINE_PRIM(_I64, kinc_bytearray_getuint32_be, _BYTES _I32);
DEFINE_PRIM(_F32, kinc_bytearray_getfloat32_be, _BYTES _I32);
DEFINE_PRIM(_F64, kinc_bytearray_getfloat64_be, _BYTES _I32);
DEFINE_PRIM(_VOID, kinc_bytearray_setint16_be, _BYTES _I32 _I32);
DEFINE_PRIM(_VOID, kinc_bytearray_setuint16_be, _BYTES _I32 _I32);
DEFINE_PRIM(_VOID, kinc_bytearray_setint32_be, _BYTES _I32 _I32);
DEFINE_PRIM(_VOID, kinc_bytearray_setuint32_be, _BYTES _I32 _I64);
DEFINE_PRIM(_VOID, kinc_bytearray_setfloat32_be, _BYTES _I32 _F32);
DEFINE_PRIM(_VOID, kinc_bytearray_setfloat64_be, _BYTES _I32 _F64);

// compute.c.h
DEFINE_PRIM(_BYTES, kinc_g4_compute_create_shader, _BYTES _I32);
DEFINE_PRIM(_VOID, kinc_g4_compute_delete_shader, _BYTES);
DEFINE_PRIM(_BYTES, kinc_g4_compute_get_constantlocation, _BYTES _BYTES);
DEFINE_PRIM(_BYTES, kinc_g4_compute_get_textureunit, _BYTES _BYTES);
DEFINE_PRIM(_VOID, kinc_g4_set_compute_shader, _BYTES);
DEFINE_PRIM(_VOID, kinc_g4_compute, _I32 _I32 _I32);

// cubemap.c.h
DEFINE_PRIM(_BYTES, kinc_cubemap_create, _I32 _I32 _I32 _I32);
DEFINE_PRIM(_I32, kinc_cubemap_texture_get_width, _BYTES);
DEFINE_PRIM(_I32, kinc_cubemap_texture_get_height, _BYTES);
DEFINE_PRIM(_I32, kinc_cubemap_target_get_width, _BYTES);
DEFINE_PRIM(_I32, kinc_cubemap_target_get_height, _BYTES);

// display.c.h
DEFINE_PRIM(_I32, kinc_display_init, _NO_ARG);
DEFINE_PRIM(_I32, kinc_display_count, _NO_ARG);
DEFINE_PRIM(_I32, kinc_display_width, _I32);
DEFINE_PRIM(_I32, kinc_display_height, _I32);
DEFINE_PRIM(_I32, kinc_display_x, _I32);
DEFINE_PRIM(_I32, kinc_display_y, _I32);
DEFINE_PRIM(_BOOL, kinc_display_is_primary, _I32);
DEFINE_PRIM(_I32, kinc_display_ppi, _NO_ARG);

// graphics.c.h
DEFINE_PRIM(_VOID, kinc_graphics_clear, _I32 _I32 _F32 _I32);
DEFINE_PRIM(_BOOL, kinc_graphics_vsynced, _NO_ARG);
DEFINE_PRIM(_I32, kinc_graphics_refreshrate, _NO_ARG);
DEFINE_PRIM(_VOID, kinc_graphics_viewport, _I32 _I32 _I32 _I32);
DEFINE_PRIM(_VOID, kinc_graphics_set_vertexbuffer, _BYTES);
DEFINE_PRIM(_VOID, kinc_graphics_set_vertexbuffers, _BYTES _BYTES _BYTES _BYTES _I32);
DEFINE_PRIM(_VOID, kinc_graphics_set_indexbuffer, _BYTES);
DEFINE_PRIM(_VOID, kinc_graphics_scissor, _I32 _I32 _I32 _I32);
DEFINE_PRIM(_VOID, kinc_graphics_disable_scissor, _NO_ARG);
DEFINE_PRIM(_BOOL, kinc_graphics_render_targets_inverted_y, _NO_ARG);
DEFINE_PRIM(_VOID, kinc_graphics_set_texture_parameters, _BYTES _I32 _I32 _I32 _I32 _I32);
DEFINE_PRIM(_VOID, kinc_graphics_set_texture3d_parameters, _BYTES _I32 _I32 _I32 _I32 _I32 _I32);
DEFINE_PRIM(_VOID, kinc_graphics_set_texture_compare_mode, _BYTES _BOOL);
DEFINE_PRIM(_VOID, kinc_graphics_set_cube_map_compare_mode, _BYTES _BOOL);
DEFINE_PRIM(_VOID, kinc_graphics_set_texture, _BYTES _BYTES);
DEFINE_PRIM(_VOID, kinc_graphics_set_texture_depth, _BYTES _BYTES);
DEFINE_PRIM(_VOID, kinc_graphics_set_texture_array, _BYTES _BYTES);
DEFINE_PRIM(_VOID, kinc_graphics_set_render_target, _BYTES _BYTES);
DEFINE_PRIM(_VOID, kinc_graphics_set_cubemap_texture, _BYTES _BYTES);
DEFINE_PRIM(_VOID, kinc_graphics_set_cubemap_depth, _BYTES _BYTES);
DEFINE_PRIM(_VOID, kinc_graphics_set_image_texture, _BYTES _BYTES);
DEFINE_PRIM(_VOID, kinc_graphics_set_cubemap_target, _BYTES _BYTES);
DEFINE_PRIM(_VOID, kinc_graphics_set_bool, _BYTES _BOOL);
DEFINE_PRIM(_VOID, kinc_graphics_set_int, _BYTES _I32);
DEFINE_PRIM(_VOID, kinc_graphics_set_int2, _BYTES _I32 _I32);
DEFINE_PRIM(_VOID, kinc_graphics_set_int3, _BYTES _I32 _I32 _I32);
DEFINE_PRIM(_VOID, kinc_graphics_set_int4, _BYTES _I32 _I32 _I32 _I32);
DEFINE_PRIM(_VOID, kinc_graphics_set_ints, _BYTES _BYTES _I32);
DEFINE_PRIM(_VOID, kinc_graphics_set_float, _BYTES _F32);
DEFINE_PRIM(_VOID, kinc_graphics_set_float2, _BYTES _F32 _F32);
DEFINE_PRIM(_VOID, kinc_graphics_set_float3, _BYTES _F32 _F32 _F32);
DEFINE_PRIM(_VOID, kinc_graphics_set_float4, _BYTES _F32 _F32 _F32 _F32);
DEFINE_PRIM(_VOID, kinc_graphics_set_floats, _BYTES _BYTES _I32);
DEFINE_PRIM(_VOID, kinc_graphics_set_matrix, _BYTES _F32 _F32 _F32 _F32 _F32 _F32 _F32 _F32 _F32 _F32 _F32 _F32 _F32 _F32 _F32 _F32);
DEFINE_PRIM(_VOID, kinc_graphics_set_matrix3, _BYTES _F32 _F32 _F32 _F32 _F32 _F32 _F32 _F32 _F32);
DEFINE_PRIM(_VOID, kinc_graphics_draw_all_indexed_vertices, _NO_ARG);
DEFINE_PRIM(_VOID, kinc_graphics_draw_indexed_vertices, _I32 _I32);
DEFINE_PRIM(_VOID, kinc_graphics_draw_all_indexed_vertices_instanced, _I32);
DEFINE_PRIM(_VOID, kinc_graphics_draw_indexed_vertices_instanced, _I32 _I32 _I32);
DEFINE_PRIM(_VOID, kinc_graphics_restore_render_target, _NO_ARG);
DEFINE_PRIM(_VOID, kinc_graphics_render_to_texture, _BYTES);
DEFINE_PRIM(_VOID, kinc_graphics_render_to_textures, _BYTES _BYTES _BYTES _BYTES _BYTES _BYTES _BYTES _BYTES _I32);
DEFINE_PRIM(_VOID, kinc_graphics_render_to_face, _BYTES _I32);
DEFINE_PRIM(_VOID, kinc_graphics_flush, _NO_ARG);

// indexbuffer.c.h
DEFINE_PRIM(_BYTES, kinc_create_indexbuffer, _I32);
DEFINE_PRIM(_VOID, kinc_delete_indexbuffer, _BYTES);
DEFINE_PRIM(_BYTES, kinc_indexbuffer_lock, _BYTES _I32 _I32);
DEFINE_PRIM(_VOID, kinc_indexbuffer_unlock, _BYTES _I32);

// kinc.c.h
DEFINE_PRIM(_VOID, init_kore, _BYTES _I32 _I32 _I32 _BOOL _I32 _I32);
DEFINE_PRIM(_VOID, kinc_init_audio, _FUN(_VOID, _I32) _FUN(_F32, _NO_ARG) _REF(_I32));
DEFINE_PRIM(_VOID, run_kore, _NO_ARG);
DEFINE_PRIM(_BYTES, kinc_file_contents, _BYTES _REF(_I32));

// shader.c.h
DEFINE_PRIM(_BYTES, kinc_create_vertexshader, _BYTES _I32);
DEFINE_PRIM(_BYTES, kinc_create_fragmentshader, _BYTES _I32);
DEFINE_PRIM(_BYTES, kinc_create_geometryshader, _BYTES _I32);
DEFINE_PRIM(_BYTES, kinc_create_tesscontrolshader, _BYTES _I32);
DEFINE_PRIM(_BYTES, kinc_create_tessevalshader, _BYTES _I32);
DEFINE_PRIM(_BYTES, kinc_vertexshader_from_source, _BYTES);
DEFINE_PRIM(_BYTES, kinc_fragmentshader_from_source, _BYTES);
DEFINE_PRIM(_BYTES, kinc_geometryshader_from_source, _BYTES);
DEFINE_PRIM(_BYTES, kinc_tesscontrolshader_from_source, _BYTES);
DEFINE_PRIM(_BYTES, kinc_tessevalshader_from_source, _BYTES);
DEFINE_PRIM(_BYTES, kinc_create_pipeline, _NO_ARG);
DEFINE_PRIM(_VOID, kinc_delete_pipeline, _BYTES);
DEFINE_PRIM(_VOID, kinc_pipeline_set_vertex_shader, _BYTES _BYTES);
DEFINE_PRIM(_VOID, kinc_pipeline_set_fragment_shader, _BYTES _BYTES);
DEFINE_PRIM(_VOID, kinc_pipeline_set_geometry_shader, _BYTES _BYTES);
DEFINE_PRIM(_VOID, kinc_pipeline_set_tesscontrol_shader, _BYTES _BYTES);
DEFINE_PRIM(_VOID, kinc_pipeline_set_tesseval_shader, _BYTES _BYTES);
DEFINE_PRIM(_VOID, kinc_pipeline_compile, _BYTES _BYTES _BYTES _BYTES _BYTES);
DEFINE_PRIM(_VOID, kinc_pipeline_set_states, _BYTES _I32 _I32 _I32 _I32 _I32 _I32 _I32 _I32 _I32 _I32 _I32 _I32 _I32 _I32 _BOOL _I32 _I32 _I32 _BOOL _BOOL _BOOL _BOOL _I32 _I32 _I32 _I32 _I32 _I32 _I32 _I32 _I32 _I32 _I32 _BOOL);
DEFINE_PRIM(_VOID, kinc_pipeline_set, _BYTES);
DEFINE_PRIM(_BYTES, kinc_pipeline_get_constantlocation, _BYTES _BYTES);
DEFINE_PRIM(_BYTES, kinc_pipeline_get_textureunit, _BYTES _BYTES);

// sound.c.h
DEFINE_PRIM(_BYTES, kinc_sound_init_wav, _BYTES _BYTES _REF(_I32) _REF(_F64));
DEFINE_PRIM(_BYTES, kinc_sound_init_vorbis, _BYTES _I32);
DEFINE_PRIM(_BOOL, kinc_sound_next_vorbis_samples, _BYTES _BYTES _I32 _BOOL _BOOL);
DEFINE_PRIM(_I32, kinc_sound_vorbis_get_length, _BYTES);
DEFINE_PRIM(_I32, kinc_sound_vorbis_get_position, _BYTES);

// storage.c.h
DEFINE_PRIM(_BYTES, kinc_file_read, _BYTES _REF(_I32));
DEFINE_PRIM(_VOID, kinc_file_write, _BYTES _BYTES _I32);

// system.c.h
DEFINE_PRIM(_VOID, kinc_log, _BYTES);
DEFINE_PRIM(_F64, kinc_get_time, _NO_ARG);
DEFINE_PRIM(_I32, kinc_get_window_width, _I32);
DEFINE_PRIM(_I32, kinc_get_window_height, _I32);
DEFINE_PRIM(_BYTES, kinc_get_system_id, _NO_ARG);
DEFINE_PRIM(_VOID, kinc_vibrate, _I32);
DEFINE_PRIM(_BYTES, kinc_get_language, _NO_ARG);
DEFINE_PRIM(_VOID, kinc_request_shutdown, _NO_ARG);
DEFINE_PRIM(_VOID, kinc_mouse_lock, _I32);
DEFINE_PRIM(_VOID, kinc_mouse_unlock, _I32);
DEFINE_PRIM(_BOOL, kinc_can_lock_mouse, _I32);
DEFINE_PRIM(_BOOL, kinc_is_mouse_locked, _I32);
DEFINE_PRIM(_VOID, kinc_show_mouse, _BOOL);
DEFINE_PRIM(_BOOL, kinc_system_is_fullscreen, _NO_ARG);
DEFINE_PRIM(_VOID, kinc_system_request_fullscreen, _NO_ARG);
DEFINE_PRIM(_VOID, kinc_system_exit_fullscreen, _I32 _I32);
DEFINE_PRIM(_VOID, kinc_system_change_resolution, _I32 _I32);
DEFINE_PRIM(_VOID, kinc_system_set_keepscreenon, _BOOL);
DEFINE_PRIM(_VOID, kinc_system_load_url, _BYTES);
DEFINE_PRIM(_BYTES, kinc_get_gamepad_id, _I32);
DEFINE_PRIM(_BYTES, kinc_get_gamepad_vendor, _I32);
DEFINE_PRIM(_BOOL, kinc_gamepad_connected, _I32);
DEFINE_PRIM(_VOID, kinc_register_keyboard, _FUN(_VOID, _I32) _FUN(_VOID, _I32) _FUN(_VOID, _I32));
DEFINE_PRIM(_VOID, kinc_register_mouse, _FUN(_VOID, _I32 _I32 _I32 _I32) _FUN(_VOID, _I32 _I32 _I32 _I32) _FUN(_VOID, _I32 _I32 _I32 _I32 _I32) _FUN(_VOID, _I32 _I32));
DEFINE_PRIM(_VOID, kinc_register_pen, _FUN(_VOID, _I32 _I32 _I32 _F64) _FUN(_VOID, _I32 _I32 _I32 _F64) _FUN(_VOID, _I32 _I32 _I32 _F64));
DEFINE_PRIM(_VOID, kinc_register_gamepad, _FUN(_VOID, _I32 _I32 _F32) _FUN(_VOID, _I32 _I32 _F32));
DEFINE_PRIM(_VOID, kinc_register_surface, _FUN(_VOID, _I32 _I32 _I32) _FUN(_VOID, _I32 _I32 _I32) _FUN(_VOID, _I32 _I32 _I32));
DEFINE_PRIM(_VOID, kinc_register_sensor, _FUN(_VOID, _F64 _F64 _F64) _FUN(_VOID, _F64 _F64 _F64));
DEFINE_PRIM(_VOID, kinc_register_callbacks, _FUN(_VOID, _NO_ARG) _FUN(_VOID, _NO_ARG) _FUN(_VOID, _NO_ARG) _FUN(_VOID, _NO_ARG) _FUN(_VOID, _NO_ARG));
DEFINE_PRIM(_VOID, kinc_register_dropfiles, _FUN(_VOID, _STRING));
DEFINE_PRIM(_VOID, kinc_register_copycutpaste, _FUN(_BYTES, _NO_ARG) _FUN(_BYTES, _NO_ARG) _FUN(_VOID, _BYTES));
DEFINE_PRIM(_BYTES, kinc_video_format, _NO_ARG);

// texture.c.h
DEFINE_PRIM(_BYTES, kinc_texture_create, _I32 _I32 _I32 _BOOL);
DEFINE_PRIM(_BYTES, kinc_texture_create_from_file, _BYTES _BOOL);
DEFINE_PRIM(_BYTES, kinc_texture_create3d, _I32 _I32 _I32 _I32 _BOOL);
DEFINE_PRIM(_BYTES, kinc_video_get_current_image, _BYTES);
DEFINE_PRIM(_BYTES, kinc_texture_from_bytes, _BYTES _I32 _I32 _I32 _BOOL);
DEFINE_PRIM(_BYTES, kinc_texture_from_bytes3d, _BYTES _I32 _I32 _I32 _I32 _BOOL);
DEFINE_PRIM(_BYTES, kinc_texture_from_encoded_bytes, _BYTES _I32 _BYTES _BOOL);
DEFINE_PRIM(_BOOL, kinc_non_pow2_textures_supported, _NO_ARG);
DEFINE_PRIM(_I32, kinc_texture_get_width, _BYTES);
DEFINE_PRIM(_I32, kinc_texture_get_height, _BYTES);
DEFINE_PRIM(_I32, kinc_texture_get_real_width, _BYTES);
DEFINE_PRIM(_I32, kinc_texture_get_real_height, _BYTES);
DEFINE_PRIM(_I32, kinc_texture_get_stride, _BYTES);
DEFINE_PRIM(_I32, kinc_texture_at, _BYTES _I32 _I32);
DEFINE_PRIM(_VOID, kinc_texture_unload, _BYTES);
DEFINE_PRIM(_VOID, kinc_render_target_unload, _BYTES);
DEFINE_PRIM(_BYTES, kinc_render_target_create, _I32 _I32 _I32 _I32 _I32);
DEFINE_PRIM(_I32, kinc_render_target_get_width, _BYTES);
DEFINE_PRIM(_I32, kinc_render_target_get_height, _BYTES);
DEFINE_PRIM(_I32, kinc_render_target_get_real_width, _BYTES);
DEFINE_PRIM(_I32, kinc_render_target_get_real_height, _BYTES);
DEFINE_PRIM(_VOID, kinc_texture_unlock, _BYTES _BYTES);
DEFINE_PRIM(_VOID, kinc_render_target_get_pixels, _BYTES _BYTES);
DEFINE_PRIM(_VOID, kinc_generate_mipmaps_texture, _BYTES _I32);
DEFINE_PRIM(_VOID, kinc_generate_mipmaps_target, _BYTES _I32);
DEFINE_PRIM(_VOID, kinc_set_mipmap_texture, _BYTES _BYTES _I32);
DEFINE_PRIM(_I32, kinc_render_target_set_depth_stencil_from, _BYTES _BYTES);
DEFINE_PRIM(_VOID, kinc_texture_clear, _BYTES _I32 _I32 _I32 _I32 _I32 _I32 _I32);

// vertexbuffer.c.h
DEFINE_PRIM(_BYTES, kinc_create_vertexstructure, _BOOL);
DEFINE_PRIM(_VOID, kinc_vertexstructure_add, _BYTES _BYTES _I32);
DEFINE_PRIM(_BYTES, kinc_create_vertexbuffer, _I32 _BYTES _I32 _I32);
DEFINE_PRIM(_VOID, kinc_delete_vertexbuffer, _BYTES);
DEFINE_PRIM(_BYTES, kinc_vertexbuffer_lock, _BYTES _I32 _I32);
DEFINE_PRIM(_VOID, kinc_vertexbuffer_unlock, _BYTES _I32);
DEFINE_PRIM(_I32, kinc_vertexbuffer_count, _BYTES);
DEFINE_PRIM(_I32, kinc_vertexbuffer_stride, _BYTES);

// video.c.h
DEFINE_PRIM(_BYTES, kinc_video_create, _BYTES);
DEFINE_PRIM(_VOID, kinc_video_play, _BYTES);
DEFINE_PRIM(_VOID, kinc_video_pause, _BYTES);
DEFINE_PRIM(_VOID, kinc_video_stop, _BYTES);
DEFINE_PRIM(_I32, kinc_video_get_duration, _BYTES);
DEFINE_PRIM(_I32, kinc_video_get_position, _BYTES);
DEFINE_PRIM(_I32, kinc_video_set_position, _BYTES _I32);
DEFINE_PRIM(_BOOL, kinc_video_is_finished, _BYTES);
DEFINE_PRIM(_I32, kinc_video_width, _BYTES);
DEFINE_PRIM(_I32, kinc_video_height, _BYTES);
DEFINE_PRIM(_VOID, kinc_video_unload, _BYTES);
